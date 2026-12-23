import Link from "next/link"

import { LensHero } from "@/components/landing/lens-hero"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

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

      <main className="mx-auto grid w-full max-w-page flex-1 content-center items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-12">
        <section aria-labelledby="hero-title" className="relative z-10 flex flex-col items-start gap-6 max-lg:items-center max-lg:text-center">
          <h1 id="hero-title" className="font-display text-[clamp(2.5rem,6vw,5rem)]/[1.15] text-balance">
            Picture it. Then make it.
          </h1>
          <p className="max-w-[46ch] text-base/7 text-muted-foreground sm:text-lg/8">
            A free, open-source studio for AI video, image and voice. You pay
            your AI provider for what you generate.
          </p>
          <Link href="/video" className={cn(buttonVariants(), "h-12 rounded-[10px] px-7 text-base font-semibold")}>
            Start creating
          </Link>
        </section>

        <LensHero className="w-full max-w-140 justify-self-center max-lg:order-first max-lg:max-w-[min(100%,22rem)]" />
      </main>
    </div>
  )
}
