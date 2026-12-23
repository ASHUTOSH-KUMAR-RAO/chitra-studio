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
