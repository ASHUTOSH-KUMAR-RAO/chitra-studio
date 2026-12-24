import { randomBytes } from "node:crypto"
import { runs, tasks } from "@trigger.dev/sdk"
import { eq } from "drizzle-orm"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DELETE as deleteGeneration } from "@/app/api/generations/[id]/route"
import { POST as generate } from "@/app/api/generations/route"
import { DELETE, GET, POST, PUT } from "@/app/api/key/route"
import { POST as upload } from "@/app/api/uploads/route"
import { open, seal } from "@/lib/byok/crypto"
import { loadKey, saveKey } from "@/lib/byok/store"
import { getDb, schema } from "@/lib/db"
import { listJobs } from "@/lib/generations"

import { createUser, request, resetDatabase } from "./helpers"

/** Made-up keys. */
const ALICE_KEY = "vck_FAKEalice000000000000AAAA"
const BOB_KEY = "vck_FAKEbob00000000000000BBBB"
const MASTER = process.env.BYOK_MASTER_KEYS!

type User = Awaited<ReturnType<typeof createUser>>
let alice: User
let bob: User
let logged: string[]

/** AI Gateway, answering every call with one status and body. */
function gateway(status = 200, body: object = { balance: "5.00", total_used: "0" }) {
  const fetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    void url
    void init
    return Response.json(body, { status })
  })
  vi.stubGlobal("fetch", fetch)
  return fetch
}

const put = (user: User, apiKey: string, extra?: object) =>
  PUT(request("/api/key", { method: "PUT", cookie: user.cookie, body: { apiKey, ...extra } }))
const read = (user: User) => GET(request("/api/key", { cookie: user.cookie }))
const testKey = (user: User) =>
  POST(request("/api/key", { method: "POST", cookie: user.cookie }))
const remove = (user: User, query = "") =>
  DELETE(request(`/api/key${query}`, { method: "DELETE", cookie: user.cookie }))

const start = (user: User) =>
  generate(
    request("/api/generations", {
      cookie: user.cookie,
      body: { kind: "audio", prompt: "hello", model: "elevenlabs/eleven-v4", voice: "21m00Tcm4TlvDq8ikWAM" },
    })
  )

const rows = () => getDb().select().from(schema.apiKeys)
const rowOf = async (user: User) =>
  (await rows()).find((row) => row.userId === user.id)!

beforeEach(async () => {
  vi.clearAllMocks()
  await resetDatabase()
  alice = await createUser("alice@example.com")
  bob = await createUser("bob@example.com")
  logged = []
  for (const method of ["log", "info", "warn", "error", "debug"] as const) {
    vi.spyOn(console, method).mockImplementation((...args) => {
      logged.push(args.map((arg) => (arg instanceof Error ? `${arg.stack}` : JSON.stringify(arg))).join(" "))
    })
  }
})

afterEach(() => {
  process.env.BYOK_MASTER_KEYS = MASTER
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("encryption", () => {
  it("opens only what it sealed, for the same user, with a fresh IV", () => {
    const first = seal("user-a", ALICE_KEY)
    const second = seal("user-a", ALICE_KEY)

    expect(open("user-a", first)).toBe(ALICE_KEY)
    expect(second.iv).not.toBe(first.iv)
    expect(second.ciphertext).not.toBe(first.ciphertext)
    expect(() => open("user-b", first)).toThrow("could not be read")
  })

  it.each(["ciphertext", "iv", "authTag"] as const)("refuses a changed %s", (field) => {
    const sealed = seal("user-a", ALICE_KEY)
    const bytes = Buffer.from(sealed[field], "base64")
    bytes[0] ^= 1

    expect(() => open("user-a", { ...sealed, [field]: bytes.toString("base64") })).toThrow(
      "could not be read"
    )
  })

  it("refuses a shortened tag", () => {
    const sealed = seal("user-a", ALICE_KEY)
    const authTag = Buffer.from(sealed.authTag, "base64").subarray(0, 4).toString("base64")

    expect(() => open("user-a", { ...sealed, authTag })).toThrow("could not be read")
  })

  const strong = randomBytes(32).toString("base64")

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["without a version", strong],
    ["too short", `1:${randomBytes(16).toString("base64")}`],
    ["all zeros", `1:${Buffer.alloc(32).toString("base64")}`],
    ["a repeated phrase", `1:${Buffer.from("password".repeat(4)).toString("base64")}`],
    ["two with one version", `1:${strong},1:${strong}`],
    ["a weak old one", `2:${strong},1:abc`],
  ])("will not save a key when the master key is %s", async (_, value) => {
    if (value === undefined) delete process.env.BYOK_MASTER_KEYS
    else process.env.BYOK_MASTER_KEYS = value
    const fetch = gateway()

    const response = await put(alice, ALICE_KEY)

    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({ code: "not_configured" })
    expect(await rows()).toEqual([])
    expect(fetch).not.toHaveBeenCalled()
  })

  it("moves a row to a new master key when it is used", async () => {
    await saveKey(alice.id, ALICE_KEY)
    const before = await rowOf(alice)

    process.env.BYOK_MASTER_KEYS = `2:${strong},${MASTER}`
    expect(await loadKey(alice.id, before.keyId)).toBe(ALICE_KEY)
    const after = await rowOf(alice)
    expect(after).toMatchObject({ keyVersion: 2, keyId: before.keyId })

    // The old master key is no longer needed for it.
    process.env.BYOK_MASTER_KEYS = `2:${strong}`
    expect(await loadKey(alice.id)).toBe(ALICE_KEY)
  })
})

describe("the key routes", () => {
  it("refuse anyone without a session", async () => {
    const fetch = gateway()
    for (const cookie of [undefined, "better-auth.session_token=forged.value"]) {
      for (const [handler, method] of [
        [GET, "GET"],
        [PUT, "PUT"],
        [POST, "POST"],
        [DELETE, "DELETE"],
      ] as const) {
        const response = await handler(
          request("/api/key", {
            method,
            cookie,
            body: method === "PUT" ? { apiKey: ALICE_KEY } : undefined,
          })
        )
        expect(response.status).toBe(401)
      }
    }
    expect(fetch).not.toHaveBeenCalled()
  })

  it.each([null, "https://evil.test", "http://localhost:3001", "null"])(
    "refuse a change from origin %s",
    async (origin) => {
      await saveKey(alice.id, ALICE_KEY)
      const fetch = gateway()
      const from = (handler: typeof PUT, method: string) => {
        const sent = request("/api/key", {
          method,
          cookie: alice.cookie,
          body: method === "PUT" ? { apiKey: BOB_KEY } : undefined,
        })
        if (origin === null) sent.headers.delete("origin")
        else sent.headers.set("origin", origin)
        return handler(sent)
      }

      for (const [handler, method] of [[PUT, "PUT"], [POST, "POST"], [DELETE, "DELETE"]] as const) {
        expect((await from(handler, method)).status).toBe(403)
      }
      expect(await loadKey(alice.id)).toBe(ALICE_KEY)
      expect(fetch).not.toHaveBeenCalled()
    }
  )

  it("refuse a body that is not JSON, or not a key", async () => {
    const fetch = gateway()
    const form = request("/api/key", { method: "PUT", cookie: alice.cookie, body: { apiKey: ALICE_KEY } })
    form.headers.set("content-type", "text/plain")

    expect((await PUT(form)).status).toBe(400)
    expect((await put(alice, "short")).status).toBe(400)
    expect((await put(alice, "has a space in it 1234567890")).status).toBe(400)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("check the key for free, store it sealed and never return it", async () => {
    const fetch = gateway()
    const saved = await put(alice, ALICE_KEY)
    const bodies = [
      await saved.text(),
      await (await read(alice)).text(),
      await (await testKey(alice)).text(),
    ]

    expect(saved.status).toBe(200)
    expect(JSON.parse(bodies[0])).toEqual({
      key: { last4: "AAAA", addedAt: expect.any(Number) },
      hasCredit: true,
    })
    for (const body of bodies) expect(body).not.toContain(ALICE_KEY)
    expect(JSON.stringify(await rows())).not.toContain(ALICE_KEY)
    // Only the balance endpoint, which generates nothing.
    for (const [url, init] of fetch.mock.calls) {
      expect(String(url)).toBe("https://ai-gateway.vercel.sh/v1/credits")
      expect(new Headers(init?.headers).get("authorization")).toBe(`Bearer ${ALICE_KEY}`)
    }
    expect(logged.join()).not.toContain(ALICE_KEY)
  })

  it("save a key with no credit, and say so", async () => {
    gateway(200, { balance: "0", total_used: "3" })
    const response = await put(alice, ALICE_KEY)

    expect(await response.json()).toMatchObject({ hasCredit: false })
    expect(await loadKey(alice.id)).toBe(ALICE_KEY)
  })

  it("save nothing the gateway rejects, and do not echo it", async () => {
    gateway(401, { error: { message: `bad key ${ALICE_KEY}`, type: "authentication_error" } })
    const response = await put(alice, ALICE_KEY)
    const body = await response.text()

    expect(response.status).toBe(422)
    expect(body).toContain("invalid_key")
    expect(body).not.toContain(ALICE_KEY)
    expect(await rows()).toEqual([])
  })

  it("keep the key out of the response and logs when the gateway is broken", async () => {
    gateway(500, { error: { message: `boom ${ALICE_KEY}`, type: "internal_server_error" } })
    const response = await put(alice, ALICE_KEY)

    expect(response.status).toBe(502)
    expect(await response.text()).not.toContain(ALICE_KEY)
    expect(logged.join()).not.toContain(ALICE_KEY)
  })

  it("limit each user's attempts", async () => {
    gateway()
    for (let attempt = 0; attempt < 10; attempt++) {
      expect((await put(alice, ALICE_KEY)).status).toBe(200)
    }
    expect((await put(alice, ALICE_KEY)).status).toBe(429)
    expect((await testKey(alice)).status).toBe(429)
    expect((await remove(alice)).status).toBe(429)
    // Someone else's count is their own.
    expect((await put(bob, BOB_KEY)).status).toBe(200)
  })
})

describe("one user and another's key", () => {
  beforeEach(async () => {
    await saveKey(alice.id, ALICE_KEY)
  })

  it("cannot be seen, tested or removed", async () => {
    const fetch = gateway()

    expect(await (await read(bob)).json()).toEqual({ key: null })
    expect((await testKey(bob)).status).toBe(422)
    await remove(bob)

    expect(await loadKey(alice.id)).toBe(ALICE_KEY)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("is not used for their generation", async () => {
    const response = await start(bob)

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ code: "no_api_key" })
    expect(tasks.trigger).not.toHaveBeenCalled()
    expect(await getDb().select().from(schema.generations)).toEqual([])
  })

  it("does not open when its row is copied to them", async () => {
    const row = await rowOf(alice)
    await getDb().insert(schema.apiKeys).values({ ...row, userId: bob.id })

    await expect(loadKey(bob.id)).rejects.toThrow("could not be read")
  })
})

describe("a generation", () => {
  it("is tied to the key ID, and carries no key to Trigger.dev", async () => {
    await saveKey(alice.id, ALICE_KEY)
    const response = await start(alice)

    const [row] = await getDb().select().from(schema.generations)
    expect(row.keyId).toBe((await rowOf(alice)).keyId)
    const sent = JSON.stringify(vi.mocked(tasks.trigger).mock.calls)
    expect(sent).toContain(row.id)
    expect(sent).not.toContain(ALICE_KEY)
    const body = await response.text()
    expect(body).not.toContain(ALICE_KEY)
    expect(body).not.toContain(row.keyId!)
  })

  it.each([
    ["replacing", () => put(alice, BOB_KEY), () => put(alice, BOB_KEY, { confirm: true })],
    ["removing", () => remove(alice), () => remove(alice, "?confirm=1")],
  ])("is counted before %s the key, which then needs confirming", async (_, ask, confirm) => {
    gateway()
    await saveKey(alice.id, ALICE_KEY)
    await start(alice)
    await start(alice)
    const before = await rowOf(alice)

    const refused = await ask()
    expect(refused.status).toBe(409)
    expect(await refused.json()).toMatchObject({ code: "jobs_running", running: 2 })
    expect(await rowOf(alice)).toEqual(before)

    expect((await confirm()).status).toBe(200)
    expect((await rows()).map((row) => row.keyId)).not.toContain(before.keyId)
  })

  it("that has finished needs no confirming", async () => {
    await saveKey(alice.id, ALICE_KEY)
    await start(alice)
    await getDb()
      .update(schema.generations)
      .set({ status: "completed" })
      .where(eq(schema.generations.userId, alice.id))

    expect((await remove(alice)).status).toBe(200)
    expect(runs.retrieve).not.toHaveBeenCalled()
  })
})

describe("a change", () => {
  const audio = { kind: "audio", prompt: "hello", model: "elevenlabs/eleven-v4", voice: "21m00Tcm4TlvDq8ikWAM" }

  it.each([null, "https://evil.test"])("is refused from origin %s on every route", async (origin) => {
    await saveKey(alice.id, ALICE_KEY)
    await start(alice)
    const [row] = await getDb().select().from(schema.generations)
    vi.mocked(tasks.trigger).mockClear()
    const from = (sent: Request) => {
      if (origin === null) sent.headers.delete("origin")
      else sent.headers.set("origin", origin)
      return sent
    }
    const cookie = alice.cookie

    const responses = [
      await generate(from(request("/api/generations", { cookie, body: audio }))),
      await deleteGeneration(from(request("/d", { cookie, method: "DELETE" })), {
        params: Promise.resolve({ id: row.id }),
      }),
      await upload(from(request("/api/uploads", { cookie, body: new FormData() }))),
    ]

    expect(responses.map((response) => response.status)).toEqual([403, 403, 403])
    expect(tasks.trigger).not.toHaveBeenCalled()
    expect(await getDb().select().from(schema.generations)).toHaveLength(1)
  })

  it("starts nothing from a body that is not sent as JSON", async () => {
    await saveKey(alice.id, ALICE_KEY)
    const sent = request("/api/generations", { cookie: alice.cookie, body: audio })
    sent.headers.set("content-type", "text/plain")

    expect((await generate(sent)).status).toBe(400)
    expect(tasks.trigger).not.toHaveBeenCalled()
  })
})

describe("internal errors", () => {
  it("carry no SQL parameter values", async () => {
    const error: Error = await getDb()
      .insert(schema.apiKeys)
      .values({
        userId: "no-such-user",
        keyId: crypto.randomUUID(),
        ...seal("no-such-user", ALICE_KEY),
        last4: "WXYZ",
      })
      .then(
        () => expect.unreachable(),
        (error) => error
      )

    expect(error.message).toContain("Database query failed (23503)")
    expect(`${error.stack}${JSON.stringify(error)}${String(error.cause ?? "")}`).not.toMatch(
      /no-such-user|WXYZ/
    )
  })

  it("are not stored when reconcile finds a run that failed", async () => {
    await saveKey(alice.id, ALICE_KEY)
    await start(alice)
    vi.mocked(runs.retrieve).mockResolvedValueOnce({
      isCompleted: true,
      isSuccess: false,
      status: "FAILED",
      error: { message: "Failed query: select 1\nparams: secret" },
    } as never)

    const [job] = await listJobs(alice.id, "audio")

    expect(job.error).toBe("The generation did not finish.")
  })
})

describe("a broken master key", () => {
  it.each([undefined, "1:abc"])("refuses to start a generation (%s)", async (value) => {
    await saveKey(alice.id, ALICE_KEY)
    if (value === undefined) delete process.env.BYOK_MASTER_KEYS
    else process.env.BYOK_MASTER_KEYS = value

    const response = await start(alice)

    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({ code: "not_configured" })
    expect(await getDb().select().from(schema.generations)).toEqual([])
    expect(tasks.trigger).not.toHaveBeenCalled()
    expect(logged).toHaveLength(1)
    expect(logged[0]).toContain("BYOK_MASTER_KEYS is missing or invalid")
    if (value) expect(logged[0]).not.toContain(value)
  })
})

describe("rotation", () => {
  it("still returns the key when the row cannot be moved", async () => {
    await saveKey(alice.id, ALICE_KEY)
    process.env.BYOK_MASTER_KEYS = `2:${randomBytes(32).toString("base64")},${MASTER}`
    const db = getDb()
    vi.spyOn(db, "update").mockReturnValue({
      set: () => ({ where: () => Promise.reject(new Error("read only")) }),
    } as never)

    expect(await loadKey(alice.id)).toBe(ALICE_KEY)
    expect(logged.join()).toContain("Failed to move an API key")
    expect(logged.join()).not.toContain(ALICE_KEY)
  })
})
