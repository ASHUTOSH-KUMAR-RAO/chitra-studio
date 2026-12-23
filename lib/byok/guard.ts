/** What a request must pass before it may change or test a key. */
import { randomUUID } from "node:crypto"
import { sql } from "drizzle-orm"

import { getDb, schema } from "@/lib/db"
import { requireUser } from "@/lib/server/session"

const LIMIT = 10
const WINDOW_MS = 60 * 1000

/** Counts this attempt and says whether the user is over the limit. */
async function overLimit(userId: string) {
  const { rateLimit } = schema
  const now = Date.now()
  const expired = sql`${rateLimit.lastRequest} <= ${now - WINDOW_MS}`
  // One statement, so requests sent together cannot each read the old count.
  const [{ count }] = await getDb()
    .insert(rateLimit)
    .values({ id: randomUUID(), key: `byok:${userId}`, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimit.count} + 1 end`,
        // The start of the window, moved only when a new one begins.
        lastRequest: sql`case when ${expired} then ${now}::bigint else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count })
  return count > LIMIT
}

const refuse = (status: number, code: string, error: string) => ({
  error: Response.json({ error, code }, { status }),
})

/**
 * A real session, a request from our own pages, and not too many of them.
 * The session cookie is SameSite=Lax; the Origin check also covers sibling
 * subdomains, which that does not.
 */
export async function guardKeyChange(request: Request) {
  const user = await requireUser(request)
  if (user.error) return user

  const origin = new URL(process.env.BETTER_AUTH_URL!).origin
  if (request.headers.get("origin") !== origin) {
    return refuse(403, "cross_site", "That request did not come from this app.")
  }
  if (await overLimit(user.userId)) {
    return refuse(429, "too_many", "Too many attempts. Wait a minute, then try again.")
  }
  return user
}
