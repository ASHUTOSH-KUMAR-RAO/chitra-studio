import type { Instrumentation } from "next"

/** Errors nothing caught, in Server Components, route handlers and the proxy. */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return

  const { captureError } = await import("@/lib/monitoring/server")
  await captureError(error, {
    source: context.routeType,
    route: context.routePath,
    method: request.method,
  })
}
