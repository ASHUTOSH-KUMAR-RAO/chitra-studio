import { PostHog } from "posthog-node"

import { sanitizeError, scrubEvent } from "@/lib/monitoring/scrub"

/** Sends one error to PostHog and waits for it. Does nothing without a key. */
export async function captureError(
  error: unknown,
  labels: Record<string, string>
) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return

  try {
    // A client per error: `shutdown` is what waits for the send, and a
    // serverless function or worker may stop right after this returns.
    const client = new PostHog(key, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST || undefined,
      before_send: scrubEvent,
      requestTimeout: 3000,
      fetchRetryCount: 0,
    })
    client.captureException(sanitizeError(error), undefined, {
      ...labels,
      $process_person_profile: false,
    })
    await client.shutdown(5000)
  } catch {
    console.warn("Could not report an error to PostHog.")
  }
}

/** For an error that is handled: logs it here and reports it. */
export async function reportError(
  message: string,
  error: unknown,
  source: string
) {
  console.error(message, error)
  await captureError(error, { source })
}
