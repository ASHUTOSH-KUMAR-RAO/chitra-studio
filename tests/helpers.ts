import { sql } from "drizzle-orm"

import { getAuth } from "@/lib/auth"
import { getDb } from "@/lib/db"

const ORIGIN = "http://localhost:3000"
export const PASSWORD = "correct-horse-battery"

export async function resetDatabase() {
  const db = getDb()
  const [row] = await db.execute<{ name: string }>(
    sql`select current_database() as name`
  )
  if (row.name !== "chitra_test") throw new Error(`Refusing to empty ${row.name}.`)
  await db.execute(
    sql`truncate generations, "user", verification, rate_limit cascade`
  )
}

export function cookieFrom(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ")
}

/** A new account with a live session. Server calls are not rate limited. */
export async function createUser(email: string) {
  const response = await getAuth().api.signUpEmail({
    body: { email, password: PASSWORD, name: email },
    asResponse: true,
  })
  const { user }: { user: { id: string } } = await response.json()
  return { id: user.id, cookie: cookieFrom(response) }
}

export function request(
  path: string,
  { cookie, body, method }: { cookie?: string; body?: unknown; method?: string } = {}
) {
  const headers = new Headers({ origin: ORIGIN })
  if (cookie) headers.set("cookie", cookie)

  let payload: BodyInit | undefined
  if (body instanceof FormData) payload = body
  else if (body !== undefined) {
    headers.set("content-type", "application/json")
    payload = JSON.stringify(body)
  }

  return new Request(`${ORIGIN}${path}`, {
    method: method ?? (payload ? "POST" : "GET"),
    headers,
    body: payload,
  })
}
