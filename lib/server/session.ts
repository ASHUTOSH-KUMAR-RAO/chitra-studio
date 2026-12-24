import { getAuth } from "@/lib/auth"

/** The signed-in user, checked against the session stored in the database. */
export async function requireUser(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers })

  if (!session) {
    return {
      error: Response.json(
        { error: "Sign in first.", code: "unauthorized" },
        { status: 401 }
      ),
    }
  }
  return { userId: session.user.id }
}

/**
 * `requireUser` for a request that changes something: it must also come from
 * our own pages. The session cookie is SameSite=Lax; the Origin check also
 * covers sibling subdomains, which that does not.
 */
export async function requireUserForChange(request: Request) {
  const user = await requireUser(request)
  if (user.error) return user

  if (request.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin) {
    return {
      error: Response.json(
        { error: "That request did not come from this app.", code: "cross_site" },
        { status: 403 }
      ),
    }
  }
  return user
}

/** The request's body, if it is sent as JSON and parses; otherwise null. */
export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null
  return request.json().catch(() => null)
}
