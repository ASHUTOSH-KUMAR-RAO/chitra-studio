"use client"

import { useEffect } from "react"
import Link from "next/link"

import { StatusScreen } from "@/components/status-screen"
import { Button, buttonVariants } from "@/components/ui/button"
import { captureClientError } from "@/lib/monitoring/client"

export function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    captureClientError(error, { source: "error-page" })
  }, [error])

  return (
    <StatusScreen title="Something went wrong" description="This screen could not load. Your work on the server is safe.">
      <Button size="lg" onClick={() => retry()} className="h-10 px-4 font-semibold">
        Try again
      </Button>
      <Link href="/explore" className={buttonVariants({ variant: "secondary", size: "lg", className: "h-10 px-4" })}>
        Back to Explore
      </Link>
    </StatusScreen>
  )
}
