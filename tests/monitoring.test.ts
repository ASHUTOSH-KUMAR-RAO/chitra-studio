import { gunzipSync } from "node:zlib"
import { afterEach, describe, expect, it, vi } from "vitest"

import { sanitizeError, scrubEvent } from "@/lib/monitoring/scrub"
import { captureError } from "@/lib/monitoring/server"

/** Made-up values that must never appear in anything sent. */
const SECRETS = {
  prompt: "a red fox in the snow",
  apiKey: "vck_FAKEFAKEFAKEFAKE1234",
  cookie: "better-auth.session_token=abc123def",
  email: "alice@example.com",
  signedUrl:
    "https://bucket.test/uploads/u1/a.png?X-Amz-Signature=deadbeefcafe",
}

function leaky() {
  const values = Object.values(SECRETS).join(" | ")
  // The last line of the message imitates a stack frame.
  const error = new Error(`${values}\n    at ${SECRETS.prompt} (x.ts:1:1)`, {
    cause: new Error(values),
  })
  // The shapes a provider error can carry a key in.
  return Object.assign(error, {
    requestBody: SECRETS,
    url: SECRETS.signedUrl,
    requestHeaders: { authorization: `Bearer ${SECRETS.apiKey}` },
    responseBody: `rejected ${SECRETS.apiKey}`,
    apiKey: SECRETS.apiKey,
  })
}

function expectClean(sent: string) {
  for (const secret of Object.values(SECRETS)) expect(sent).not.toContain(secret)
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe("scrubbing", () => {
  it("keeps an error's type and stack, not its message or extra fields", () => {
    const safe = sanitizeError(new TypeError(leaky().message))

    expect(safe.name).toBe("TypeError")
    expect(safe.stack).toMatch(/monitoring\.test\.ts:\d+:\d+/)
    expectClean(`${safe.message}${safe.stack}${JSON.stringify(safe)}`)
    expectClean(JSON.stringify(Object.entries(sanitizeError(leaky()))))
  })

  it("drops unlisted properties and every message", () => {
    const event = scrubEvent({
      event: "$exception",
      properties: {
        source: "api",
        $current_url: SECRETS.signedUrl,
        $referrer: SECRETS.signedUrl,
        prompt: SECRETS.prompt,
        email: SECRETS.email,
        cookie: SECRETS.cookie,
        $exception_list: [
          {
            type: SECRETS.prompt,
            value: SECRETS.apiKey,
            stacktrace: {
              type: "raw",
              frames: [
                {
                  filename: SECRETS.signedUrl,
                  lineno: 1,
                  context_line: SECRETS.prompt,
                  vars: SECRETS,
                },
              ],
            },
          },
        ],
      },
    })

    expect(event?.properties?.source).toBe("api")
    expectClean(JSON.stringify(event))
  })

  it("lets nothing but errors through", () => {
    expect(scrubEvent({ event: "$pageview", properties: {} })).toBeNull()
  })
})

describe("server reports", () => {
  function spyOnFetch() {
    const fetch = vi.fn(async (_url: string, init: { body?: unknown }) => {
      void init
      return new Response("{}")
    })
    vi.stubGlobal("fetch", fetch)
    return fetch
  }

  async function bodyOf(body: unknown) {
    if (typeof body === "string") return body
    const bytes = Buffer.from(await new Response(body as BodyInit).arrayBuffer())
    return gunzipSync(bytes).toString()
  }

  it("send nothing without a key", async () => {
    const fetch = spyOnFetch()
    await captureError(leaky(), { source: "api" })
    expect(fetch).not.toHaveBeenCalled()
  })

  it("are sent before returning, with no secrets in them", async () => {
    const fetch = spyOnFetch()
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_test")
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://posthog.test")

    await captureError(leaky(), { source: "worker", run_id: "run_1" })

    expect(fetch).toHaveBeenCalledOnce()
    expect(fetch.mock.calls[0][0]).toContain("https://posthog.test/")
    const sent = await bodyOf(fetch.mock.calls[0][1].body)
    expect(sent).toContain("$exception")
    expect(sent).toContain("run_1")
    expectClean(sent)
  })
})

describe("browser setup", () => {
  async function load() {
    const posthog = { init: vi.fn(), captureException: vi.fn() }
    vi.doMock("posthog-js", () => ({ default: posthog }))
    const client = await import("@/lib/monitoring/client")
    client.initMonitoring()
    client.captureClientError(leaky(), { source: "generate" })
    return posthog
  }

  it("does nothing without a key", async () => {
    const posthog = await load()
    expect(posthog.init).not.toHaveBeenCalled()
    expect(posthog.captureException).not.toHaveBeenCalled()
  })

  it("stores no cookies and records nothing on its own", async () => {
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_test")
    const posthog = await load()

    expect(posthog.init).toHaveBeenCalledWith(
      "phc_test",
      expect.objectContaining({
        persistence: "memory",
        autocapture: false,
        disable_session_recording: true,
        before_send: expect.any(Function),
      })
    )
    const [sent] = posthog.captureException.mock.calls[0]
    expectClean(`${sent.message}${sent.stack}`)
  })
})
