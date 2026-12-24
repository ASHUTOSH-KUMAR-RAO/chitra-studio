/** The shape of every refusal: a message for the user and a code for the app. */
export function apiError(status: number, code: string, error: string) {
  return Response.json({ error, code }, { status })
}
