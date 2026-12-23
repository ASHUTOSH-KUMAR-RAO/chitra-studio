import { auth, runs, tasks } from "@trigger.dev/sdk"
import { eq } from "drizzle-orm"
import { NextRequest } from "next/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { GET as getFile } from "@/app/api/generations/[id]/file/route"
import { DELETE } from "@/app/api/generations/[id]/route"
import { GET as list, POST as generate } from "@/app/api/generations/route"
import { POST as upload } from "@/app/api/uploads/route"
import { getDb, schema } from "@/lib/db"
import { putObject, signUrl, uploadPrefix } from "@/lib/storage"
import proxy from "@/proxy"

import { createUser, request, resetDatabase } from "./helpers"

type User = Awaited<ReturnType<typeof createUser>>

let alice: User
let bob: User
let done: string
let pending: string

const params = (id: string) => ({ params: Promise.resolve({ id }) })

async function insert(
  userId: string,
  values: Partial<typeof schema.generations.$inferInsert>
) {
  const [row] = await getDb()
    .insert(schema.generations)
    .values({
      userId,
      kind: "audio",
      settings: { kind: "audio", prompt: "hello", model: "m", voice: "v" },
      ...values,
    })
    .returning()
  return row.id
}

const exists = async (id: string) =>
  (
    await getDb()
      .select()
      .from(schema.generations)
      .where(eq(schema.generations.id, id))
  ).length === 1

beforeEach(async () => {
  vi.clearAllMocks()
  await resetDatabase()
  alice = await createUser("alice@example.com")
  bob = await createUser("bob@example.com")
  done = await insert(alice.id, {
    status: "completed",
    outputs: [{ key: "generations/a/1/0.mp3", contentType: "audio/mpeg" }],
  })
  pending = await insert(alice.id, { runId: "run_alice" })
})

describe("signed out", () => {
  const calls: [string, (cookie?: string) => Promise<Response | undefined>][] = [
    ["list", (cookie) => list(request("/api/generations?kind=audio", { cookie }))],
    ["generate", (cookie) => generate(request("/api/generations", { cookie, body: {} }))],
    ["read", (cookie) => getFile(request("/f", { cookie }), params(done))],
    ["delete", (cookie) => DELETE(request("/d", { cookie, method: "DELETE" }), params(done))],
    ["upload", (cookie) => upload(request("/api/uploads", { cookie, body: new FormData() }))],
    [
      "upload through the proxy",
      (cookie) =>
        proxy(
          new NextRequest("http://localhost:3000/api/uploads", {
            method: "POST",
            headers: { "content-length": "10", ...(cookie && { cookie }) },
          })
        ),
    ],
  ]

  it.each(calls)("%s is 401, with no cookie or a made-up one", async (_, call) => {
    for (const cookie of [undefined, "better-auth.session_token=forged.value"]) {
      const response = await call(cookie)
      expect(response?.status).toBe(401)
      expect(await response?.json()).toMatchObject({ code: "unauthorized" })
    }
    expect(await exists(done)).toBe(true)
  })
})

describe("another user's items", () => {
  it("are not listed, and no run token is made for them", async () => {
    const response = await list(
      request("/api/generations?kind=audio", { cookie: bob.cookie })
    )
    expect(await response.json()).toEqual({ jobs: [] })
    expect(auth.createPublicToken).not.toHaveBeenCalled()
  })

  it("cannot be read or downloaded", async () => {
    for (const path of ["/f", "/f?download"]) {
      const response = await getFile(
        request(path, { cookie: bob.cookie }),
        params(done)
      )
      expect(response.status).toBe(404)
    }
    expect(signUrl).not.toHaveBeenCalled()
  })

  it("cannot be deleted or cancelled", async () => {
    for (const id of [done, pending]) {
      const response = await DELETE(
        request("/d", { cookie: bob.cookie, method: "DELETE" }),
        params(id)
      )
      expect(response.status).toBe(404)
      expect(await exists(id)).toBe(true)
    }
    expect(runs.cancel).not.toHaveBeenCalled()
  })

  it("cannot be referenced", async () => {
    const response = await generate(
      request("/api/generations", {
        cookie: bob.cookie,
        body: {
          kind: "image",
          prompt: "a cat",
          references: [`${uploadPrefix(alice.id)}photo.png`],
        },
      })
    )
    expect(response.status).toBe(404)
    expect(tasks.trigger).not.toHaveBeenCalled()
  })
})

describe("the owner", () => {
  it("lists their own, with a token for their own run only", async () => {
    const response = await list(
      request("/api/generations?kind=audio", { cookie: alice.cookie })
    )
    const { jobs }: { jobs: { id: string }[] } = await response.json()

    expect(jobs.map((job) => job.id).sort()).toEqual([done, pending].sort())
    expect(auth.createPublicToken).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ scopes: { read: { runs: ["run_alice"] } } })
    )
  })

  it("can read a result, and delete it after its run is cancelled", async () => {
    const file = await getFile(request("/f", { cookie: alice.cookie }), params(done))
    expect(file.status).toBe(307)

    const response = await DELETE(
      request("/d", { cookie: alice.cookie, method: "DELETE" }),
      params(pending)
    )
    expect(response.status).toBe(204)
    expect(runs.cancel).toHaveBeenCalledWith("run_alice")
    expect(await exists(pending)).toBe(false)
  })

  it("keeps the row when the run cannot be cancelled", async () => {
    vi.mocked(runs.cancel).mockRejectedValueOnce(new Error("offline"))
    const response = await DELETE(
      request("/d", { cookie: alice.cookie, method: "DELETE" }),
      params(pending)
    )
    expect(response.status).toBe(502)
    expect(await exists(pending)).toBe(true)
  })

  it("uploads under their own path", async () => {
    const body = new FormData()
    body.append("file", new File(["x"], "a.png", { type: "image/png" }))
    const response = await upload(
      request("/api/uploads", { cookie: alice.cookie, body })
    )
    const { key }: { key: string } = await response.json()

    expect(key.startsWith(uploadPrefix(alice.id))).toBe(true)
    expect(putObject).toHaveBeenCalledOnce()
  })
})
