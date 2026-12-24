/**
 * The only way this app reaches AI Gateway: with one user's own key.
 */
import { createGateway, customProvider } from "ai"

import { KeyError, SafeError } from "@/lib/byok/errors"
import { loadKey } from "@/lib/byok/store"

// A model named by a string would use AI_GATEWAY_API_KEY or a Vercel OIDC
// token from the environment. This provider has no models, so it fails instead.
globalThis.AI_SDK_DEFAULT_PROVIDER = customProvider({})

/** The key is passed as a callback, which may not fall back to anything else. */
function gatewayWith(apiKey: string) {
  return createGateway({ apiKey: () => apiKey })
}

const redact = (text: string, apiKey: string) =>
  text.replaceAll(apiKey, "[removed]").replace(/vck_[\w-]+/g, "[removed]")

function statusOf(error: unknown): number | undefined {
  const { name, statusCode, lastError } = (error ?? {}) as {
    name?: string
    statusCode?: number
    lastError?: unknown
  }
  if (statusCode ?? lastError) return statusCode ?? statusOf(lastError)
  // For text models the AI SDK swaps a rejected key for an error with no
  // status, under one of these names (the second in production).
  return name === "GatewayAuthenticationError" || name === "GatewayError" ? 401 : undefined
}

/**
 * A copy of a provider error that is safe to store, log and report: no cause,
 * request or response, and no key in the message.
 */
function safeError(error: unknown, apiKey: string) {
  switch (statusOf(error)) {
    case 401:
      return new KeyError("invalid_key")
    case 402:
      return new KeyError("no_credit")
    case 403:
      return new SafeError("Your AI Gateway plan or settings do not allow this model.")
    case 429:
      return new SafeError("AI Gateway is limiting your requests. Wait a little, then try again.")
    case undefined:
      // Not an answer from AI Gateway, so nothing is known about the message.
      return new SafeError("The generation failed.")
    default:
      return new SafeError(redact((error as Error).message, apiKey))
  }
}

/** Whose key a job runs on, and which one it started with. */
export type KeyOwner = { userId: string; keyId: string | null }

/**
 * Loads the user's key, makes one gateway call with it and lets it go. Errors
 * from the call come out made safe.
 */
export async function withGateway<T>(
  { userId, keyId }: KeyOwner,
  call: (
    gateway: ReturnType<typeof createGateway>,
    clean: (text: string) => string
  ) => Promise<T>
): Promise<T> {
  // A generation from before keys were per user has no key ID to match.
  if (!keyId) throw new KeyError("missing")
  const apiKey = await loadKey(userId, keyId)
  try {
    return await call(gatewayWith(apiKey), (text) => redact(text, apiKey))
  } catch (error) {
    throw safeError(error, apiKey)
  }
}

/**
 * Asks AI Gateway for the key's credit balance, which needs the key and
 * generates nothing. Says whether there is any credit.
 */
export async function checkKey(apiKey: string) {
  try {
    const { balance } = await gatewayWith(apiKey).getCredits()
    return { hasCredit: Number(balance) > 0 }
  } catch (error) {
    throw safeError(error, apiKey)
  }
}
