/**
 * The signed-in user's AI Gateway key. No response ever carries the key: only
 * its last four characters and when it was added.
 */
import { KeyError } from "@/lib/byok/errors"
import { checkKey } from "@/lib/byok/gateway"
import { guardKeyChange } from "@/lib/byok/guard"
import { keyStatus, loadKey, removeKey, saveKey } from "@/lib/byok/store"
import { currentKeyVersion } from "@/lib/byok/crypto"
import { countRunning } from "@/lib/generations"
import { reportError } from "@/lib/monitoring/server"
import { requireUser } from "@/lib/server/session"

/** Any printable string without spaces: the format of a key may change. */
const KEY_FORMAT = /^[\x21-\x7e]{20,200}$/

async function status(userId: string, extra?: object) {
  const key = await keyStatus(userId)
  return Response.json(
    { key: key && { last4: key.last4, addedAt: key.addedAt.getTime() }, ...extra },
    { headers: { "cache-control": "no-store" } }
  )
}

async function failure(error: unknown) {
  if (error instanceof KeyError) {
    return Response.json(
      { error: error.message, code: error.code },
      { status: error.code === "not_configured" ? 503 : 422 }
    )
  }
  await reportError("An API key request failed", error, "api")
  return Response.json(
    { error: "Could not check the key with AI Gateway. Try again.", code: "check_failed" },
    { status: 502 }
  )
}

/** Running jobs stop when their key goes, so that has to be confirmed. */
async function unconfirmed(userId: string, confirmed: boolean) {
  if (confirmed) return
  const running = await countRunning(userId)
  if (running === 0) return
  return Response.json(
    { error: "Generations are still running.", code: "jobs_running", running },
    { status: 409 }
  )
}

export async function GET(request: Request) {
  const user = await requireUser(request)
  if (user.error) return user.error
  return status(user.userId)
}

/** Adds or replaces the key, after AI Gateway has accepted it. */
export async function PUT(request: Request) {
  const user = await guardKeyChange(request)
  if (user.error) return user.error

  const body: { apiKey?: unknown; confirm?: unknown } | null = request.headers
    .get("content-type")
    ?.startsWith("application/json")
    ? await request.json().catch(() => null)
    : null
  const apiKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : ""
  if (!KEY_FORMAT.test(apiKey)) {
    return Response.json(
      { error: "Paste the whole key, with no spaces.", code: "invalid_format" },
      { status: 400 }
    )
  }

  try {
    // Refused before anything else if the master key is missing or weak.
    currentKeyVersion()
    const waiting = await unconfirmed(user.userId, body?.confirm === true)
    if (waiting) return waiting
    const { hasCredit } = await checkKey(apiKey)
    await saveKey(user.userId, apiKey)
    return status(user.userId, { hasCredit })
  } catch (error) {
    return failure(error)
  }
}

/** Tests the saved key. */
export async function POST(request: Request) {
  const user = await guardKeyChange(request)
  if (user.error) return user.error

  try {
    const { hasCredit } = await checkKey(await loadKey(user.userId))
    return status(user.userId, { hasCredit })
  } catch (error) {
    return failure(error)
  }
}

export async function DELETE(request: Request) {
  const user = await guardKeyChange(request)
  if (user.error) return user.error

  const confirmed = new URL(request.url).searchParams.has("confirm")
  const waiting = await unconfirmed(user.userId, confirmed)
  if (waiting) return waiting
  await removeKey(user.userId)
  return status(user.userId)
}
