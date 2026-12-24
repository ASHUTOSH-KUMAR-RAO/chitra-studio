"use client"

import { useEffect } from "react"

import { captureClientError } from "@/lib/monitoring/client"

import "./globals.css"

/** The last resort, when the root layout itself fails. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    captureClientError(error, { source: "global-error" })
  }, [error])

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">The app could not load.</p>
        {/* A full load: the app itself is what failed. */}
        <button type="button" onClick={() => window.location.reload()} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Reload
        </button>
      </body>
    </html>
  )
}
