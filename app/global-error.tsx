"use client"

import NextError from "next/error"
import { useEffect } from "react"

import { captureClientError } from "@/lib/monitoring/client"

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string }
}) {
  useEffect(() => {
    captureClientError(error, { source: "global-error" })
  }, [error])

  return (
    <html>
      <body>
        {/* The App Router has no status code for errors, so 0 shows a generic message. */}
        <NextError statusCode={0} />
      </body>
    </html>
  )
}
