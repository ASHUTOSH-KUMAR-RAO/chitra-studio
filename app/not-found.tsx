import type { Metadata } from "next"
import Link from "next/link"

import { StatusScreen } from "@/components/status-screen"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <StatusScreen title="Out of frame" description="There is no page at this address.">
        <Link href="/explore" className={buttonVariants({ size: "lg", className: "h-10 px-4 font-semibold" })}>
          Go to Explore
        </Link>
        <Link href="/" className={buttonVariants({ variant: "secondary", size: "lg", className: "h-10 px-4" })}>
          Home
        </Link>
      </StatusScreen>
    </main>
  )
}
