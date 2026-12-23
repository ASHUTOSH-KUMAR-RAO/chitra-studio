import Link from "next/link"

import { Photo, StockNote } from "@/components/landing/photo"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme"

/** The frame of sign-in and sign-up: the form, with a photo beside it on desktop. */
export function AuthScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 lg:grid lg:grid-cols-2">
      <div className="relative bg-media max-lg:hidden">
        <Photo id="show-lighthouse" sizes="50vw" priority />
        <div className="absolute inset-x-0 bottom-0 bg-background/90 px-6 py-3">
          <StockNote />
        </div>
      </div>
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <header className="flex h-15 shrink-0 items-center justify-between gap-3 px-4">
          <Link href="/" className="rounded-md">
            <Logo />
          </Link>
          <ThemeToggle />
        </header>
        <div className="flex flex-1 flex-col items-center justify-center py-8">{children}</div>
      </main>
    </div>
  )
}
