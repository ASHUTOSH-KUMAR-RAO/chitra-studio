/**
 * The real tasks, with Trigger.dev's runtime and AI Gateway stood in for.
 */
import { logger, metadata, wait } from "@trigger.dev/sdk"
import { generateText } from "ai"
import { eq } from "drizzle-orm"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { removeKey, saveKey, keyStatus } from "@/lib/byok/store"
import { getDb, schema } from "@/lib/db"
import type { GenerationSettings } from "@/lib/generation"
import { generateSpeechTask } from "@/src/trigger/generate-speech"
import { generateVideoTask } from "@/src/trigger/generate-video"

import { createUser, resetDatabase } from "./helpers"

vi.mock("@trigger.dev/sdk", () => ({
  task: (options: unknown) => options,
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
  metadata: { set: vi.fn() },
  wait: { for: vi.fn() },
  AbortTaskRunError: class extends Error {},
  auth: {},
  idempotencyKeys: {},
  runs: {},
  tasks: {},
}))

/** Made-up keys. */
const KEY = "vck_FAKEalice000000000000AAAA"
const OTHER_KEY = "vck_FAKEother000000000000CCCC"

const SPEECH: GenerationSettings = {
  kind: "audio",
  prompt: "hello",
  model: "elevenlabs/eleven-v4",
  voice: "21m00Tcm4TlvDq8ikWAM",
}
const VIDEO: GenerationSettings = {
  kind: "video",
  prompt: "a fox",
  model: "alibaba/wan-v3.0-video",
  preset: "none",
  duration: 5,
  aspectRatio: "16:9",
  resolution: "720p",
  audio: true,
  enhance: true,
}

let userId: string

type Task = {
  run: (payload: { generationId: string }) => Promise<unknown>
  onFailure: (event: { payload: { generationId: string }; error: unknown }) => Promise<void>
}

/** A queued generation, tied to the key saved now. */
async function queue(settings: GenerationSettings) {
  const key = await keyStatus(userId)
  const [row] = await getDb()
    .insert(schema.generations)
    .values({ userId, kind: settings.kind, settings, keyId: key?.keyId })
    .returning()
  return row.id
}

/** Runs a task as Trigger.dev would, and returns what the user is told. */
async function run(task: unknown, generationId: string) {
  const { run, onFailure } = task as Task
  const payload = { generationId }
  const thrown = await run(payload).then(
    () => undefined,
    async (error: Error) => {
      await onFailure({ payload, error })
      return error
    }
  )
  const [row] = await getDb()
    .select()
    .from(schema.generations)
    .where(eq(schema.generations.id, generationId))
  return { thrown, message: row.error }
}

/** Everything Trigger.dev would record of a run, and the console. */
let consoleLines: unknown[]
const recorded = (thrown?: Error) =>
  [
    thrown?.stack,
    JSON.stringify(thrown),
    String(thrown?.cause ?? ""),
    JSON.stringify([logger, metadata].flatMap((target) => Object.values(target).map((fn) => vi.mocked(fn).mock.calls))),
    JSON.stringify(consoleLines),
  ].join()

function gateway(...answers: [number, object][]) {
  const fetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    void url
    void init
    const [status, body] = answers.length > 1 ? answers.shift()! : answers[0]
    return Response.json(body, { status })
  })
  vi.stubGlobal("fetch", fetch)
  return fetch
}

const refusal = (type: string, message = "no") => ({ error: { type, message } })

beforeEach(async () => {
  vi.clearAllMocks()
  await resetDatabase()
  userId = (await createUser("alice@example.com")).id
  await saveKey(userId, KEY)
  consoleLines = []
  for (const method of ["log", "info", "warn", "error"] as const) {
    vi.spyOn(console, method).mockImplementation((...args) => void consoleLines.push(args.map(String)))
  }
})

afterEach(() => {
  delete process.env.AI_GATEWAY_API_KEY
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe("a worker", () => {
  it("calls the gateway with the owner's key, whatever the environment holds", async () => {
    process.env.AI_GATEWAY_API_KEY = OTHER_KEY
    const fetch = gateway([401, refusal("authentication_error")])

    const { thrown, message } = await run(generateSpeechTask, await queue(SPEECH))

    expect(new Headers(fetch.mock.calls[0][1]?.headers).get("authorization")).toBe(`Bearer ${KEY}`)
    expect(message).toBe("AI Gateway rejected your API key. Replace it in Settings.")
    expect(recorded(thrown)).not.toContain(KEY)
  })

  it("cannot call a model by name, which would use the environment's key", async () => {
    process.env.AI_GATEWAY_API_KEY = OTHER_KEY
    const fetch = gateway([200, {}])

    await expect(generateText({ model: "openai/gpt-5-mini", prompt: "hi" })).rejects.toThrow()
    expect(fetch).not.toHaveBeenCalled()
  })

  it.each([
    ["was removed", () => removeKey(userId), "was removed"],
    ["was replaced", () => saveKey(userId, OTHER_KEY), "was replaced"],
  ])("stops without calling out when the key %s while the job waited", async (_, change, told) => {
    const fetch = gateway([200, {}])
    const id = await queue(SPEECH)
    await change()

    const { message } = await run(generateSpeechTask, id)

    expect(message).toContain(told)
    expect(fetch).not.toHaveBeenCalled()
  })

  it.each([
    ["no credit", 402, "insufficient_funds"],
    ["a spent budget", 402, "quota_for_entity_exceeded"],
  ])("says so for %s", async (_, status, type) => {
    gateway([status, refusal(type)])

    const { message } = await run(generateSpeechTask, await queue(SPEECH))

    expect(message).toContain("no credit left")
  })

  it("strips a key that a provider quotes back", async () => {
    gateway([400, refusal("invalid_request_error", `Bad request with ${KEY}`)])

    const { thrown, message } = await run(generateSpeechTask, await queue(SPEECH))

    expect(message).toContain("[removed]")
    expect(message).not.toContain(KEY)
    expect(recorded(thrown)).not.toContain(KEY)
  })

  it.each(["test", "production"])(
    "does not go on to the video when enhancing finds the key refused (%s)",
    async (mode) => {
    vi.stubEnv("NODE_ENV", mode)
    const fetch = gateway([401, refusal("authentication_error")])

    const { message } = await run(generateVideoTask, await queue(VIDEO))

    expect(message).toContain("rejected your API key")
    expect(fetch).toHaveBeenCalledOnce()
  }
  )

  it("stops checking on a video once the key is removed", async () => {
    const fetch = gateway([200, { operation: { id: "op" } }])
    vi.mocked(wait.for).mockImplementationOnce(async () => removeKey(userId))

    const { thrown, message } = await run(
      generateVideoTask,
      await queue({ ...VIDEO, enhance: false })
    )

    expect(message).toContain("was removed")
    // The start, and no status check after the key had gone.
    expect(fetch).toHaveBeenCalledOnce()
    expect(recorded(thrown)).not.toContain(KEY)
  })

  it("keeps checking a started video when a check says there is no credit", async () => {
    const fetch = gateway(
      [200, { operation: { id: "op" } }],
      [402, refusal("insufficient_funds")],
      [200, { status: "error", error: "Render failed." }]
    )

    const { message } = await run(generateVideoTask, await queue({ ...VIDEO, enhance: false }))

    expect(fetch).toHaveBeenCalledTimes(3)
    expect(message).toBe("Render failed.")
  })

  it("stores a generic message for an internal error", async () => {
    const id = await queue(SPEECH)
    await (generateSpeechTask as unknown as Task).onFailure({
      payload: { generationId: id },
      error: new Error("Failed query: select 1 params: secret"),
    })

    const [row] = await getDb()
      .select()
      .from(schema.generations)
      .where(eq(schema.generations.id, id))
    expect(row.error).toBe("The generation failed.")
  })
})
