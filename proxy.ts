import type { NextRequest } from "next/server"

import { getAuth } from "@/lib/auth"
import { MAX_UPLOAD_BODY_BYTES } from "@/lib/upload-limits"
import { apiError } from "@/lib/server/api-error"

const MB = 1024 * 1024

/**
 * The largest request body each route takes. Bodies are buffered in memory
 * before a route handler sees them, so the size is settled here, from the
 * declared length, before any of it is read.
 */
const BODY_LIMIT = 1 * MB

export default async function proxy(request: NextRequest) {
  // A body with no declared length could be any size.
  if (request.headers.has("transfer-encoding")) {
    return apiError(411, "length_required", "Length required.")
  }

  const upload = request.nextUrl.pathname === "/api/uploads"
  const length = Number(request.headers.get("content-length") ?? 0)
  if (!(length <= (upload ? MAX_UPLOAD_BODY_BYTES : BODY_LIMIT))) {
    return apiError(413, "body_too_large", "Request body too large.")
  }

  // Only a signed-in user gets to send the large one.
  if (upload && !(await getAuth().api.getSession({ headers: request.headers }))) {
    return apiError(401, "unauthorized", "Sign in first.")
  }
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
