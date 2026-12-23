import { eq } from "drizzle-orm"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { POST } from "@/app/api/auth/[...all]/route"
import { createAuth, getAuth } from "@/lib/auth"
import { getDb, schema } from "@/lib/db"

import { assertTestDatabase } from "./database-guard"
import {
  cookieFrom,
  createUser,
  PASSWORD,
  request,
  resetDatabase,
} from "./helpers"

const EMAIL = "alice@example.com"

/** A browser request from one address, which is what the limits count. */
function send(path: string, body: unknown, ip = "203.0.113.1", cookie?: string) {
  const call = request(`/api/auth${path}`, { body, cookie })
  call.headers.set("x-forwarded-for", ip)
  return call
}

const signIn = (password: string, ip?: string) =>
  POST(send("/sign-in/email", { email: EMAIL, password }, ip))

const session = (cookie: string) =>
  getAuth().api.getSession({ headers: new Headers({ cookie }) })

beforeEach(async () => {
  vi.unstubAllEnvs()
  await resetDatabase()
})

describe("sign in and out", () => {
  it("signs in with secure cookie settings, and rejects a wrong password", async () => {
    await createUser(EMAIL)

    expect((await signIn("not-the-password")).status).toBe(401)

    const response = await signIn(PASSWORD)
    expect(response.status).toBe(200)
    expect(response.headers.getSetCookie()[0]).toMatch(/HttpOnly.*SameSite=Lax/i)
    expect(await session(cookieFrom(response))).not.toBeNull()
  })

  it("stores a password hash, never the password", async () => {
    await createUser(EMAIL)
    const [account] = await getDb().select().from(schema.account)
    expect(account.password).not.toContain(PASSWORD)
  })

  it("ends the session on sign-out", async () => {
    const { cookie } = await createUser(EMAIL)
    const response = await POST(send("/sign-out", {}, undefined, cookie))

    expect(response.status).toBe(200)
    expect(await session(cookie)).toBeNull()
  })
})

describe("with ALLOW_SIGNUP off", () => {
  it.each(["", "false", "TRUE"])("refuses email sign-up (%j)", async (value) => {
    vi.stubEnv("ALLOW_SIGNUP", value)

    const response = await createAuth().handler(
      send("/sign-up/email", { email: EMAIL, password: PASSWORD, name: "A" })
    )

    expect(response.status).toBe(400)
    expect(await getDb().select().from(schema.user)).toEqual([])
  })

  it("still signs in existing users", async () => {
    await createUser(EMAIL)
    vi.stubEnv("ALLOW_SIGNUP", "false")

    const response = await createAuth().handler(
      send("/sign-in/email", { email: EMAIL, password: PASSWORD })
    )
    expect(response.status).toBe(200)
  })

  it("closes Google sign-up too", () => {
    vi.stubEnv("ALLOW_SIGNUP", "false")
    vi.stubEnv("GOOGLE_CLIENT_ID", "test-id")
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-secret")

    expect(createAuth().options.socialProviders.google?.disableSignUp).toBe(true)
  })
})

describe("Google tokens", () => {
  it("are encrypted, and the ID token is not stored", async () => {
    const { id } = await createUser(EMAIL)
    expect(getAuth().options.account.encryptOAuthTokens).toBe(true)

    const { internalAdapter } = await getAuth().$context
    const account = await internalAdapter.createAccount({
      userId: id,
      providerId: "google",
      accountId: "g-1",
      idToken: "created-token",
    })
    await internalAdapter.updateAccount(account.id, { idToken: "updated-token" })

    const [stored] = await getDb()
      .select()
      .from(schema.account)
      .where(eq(schema.account.providerId, "google"))
    expect(stored.idToken).toBeNull()
  })
})

describe("rate limit: 5 tries a minute for each address", () => {
  it("blocks the sixth sign-in, but not another address", async () => {
    await createUser(EMAIL)

    for (let attempt = 0; attempt < 5; attempt++) {
      expect((await signIn("not-the-password")).status).toBe(401)
    }
    const blocked = await signIn(PASSWORD)
    expect(blocked.status).toBe(429)
    expect(Number(blocked.headers.get("x-retry-after"))).toBeGreaterThan(10)
    expect((await signIn(PASSWORD, "203.0.113.2")).status).toBe(200)
  })

  it("blocks the sixth sign-up", async () => {
    const signUp = (n: number) =>
      POST(
        send("/sign-up/email", {
          email: `user${n}@example.com`,
          password: PASSWORD,
          name: "U",
        })
      )

    for (let n = 0; n < 5; n++) expect((await signUp(n)).status).toBe(200)
    expect((await signUp(5)).status).toBe(429)
  })

  it("is stored in the database", async () => {
    await signIn("x")
    const rows = await getDb().select().from(schema.rateLimit)
    expect(rows.map((row) => row.key)).toEqual(["203.0.113.1|/sign-in/email"])
  })
})

describe("test database guard", () => {
  it.each([
    "postgresql://u:p@127.0.0.1:5440/chitra_dev",
    "postgresql://u:p@127.0.0.1:5432/chitra_test",
    "postgresql://u:p@db.example.com:5440/chitra_test",
    "postgresql://u:p@127.0.0.1:5440/chitra_test?database=chitra_dev",
  ])("refuses %s", (url) => {
    expect(() => assertTestDatabase(url)).toThrow()
  })

})
