import Link from "next/link"

import { Hero } from "@/components/landing/hero"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme"
import { buttonVariants } from "@/components/ui/button"

export default function LandingPage() {
  return (
    // Clipped, so the lines around the lens never add a sideways scroll.
    <div className="flex min-h-full shrink-0 flex-col overflow-x-clip">
      <header className="relative z-10 mx-auto flex h-18 w-full max-w-page shrink-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-12">
        <Link href="/" className="rounded-md">
          <Logo intro className="max-sm:[&>span]:sr-only" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link href="/explore" className={buttonVariants({ variant: "ghost", size: "lg" })}>
            Explore
          </Link>
          <Link href="/sign-in" className={buttonVariants({ variant: "ghost", size: "lg" })}>
            Sign in
          </Link>
          <ThemeToggle />
        </nav>
      </header>

      <main>
        <Hero />
        <section aria-labelledby="make-title" className="mx-auto w-full max-w-page px-4 pt-6 pb-24 sm:px-6 lg:px-12">
          <h2 id="make-title" className="font-display text-3xl/10">
            What you can make
          </h2>
          <p className="mt-2 max-w-[60ch] text-muted-foreground">
            Video from a prompt or an image, still images, and voiceovers from a script.
          </p>
        </section>
      </main>
    </div>
  )
}
