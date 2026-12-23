import { Closing } from "@/components/landing/closing"
import { Faq } from "@/components/landing/faq"
import { Footer } from "@/components/landing/footer"
import { Ideas } from "@/components/landing/ideas"
import { Link } from "@/components/landing/link"
import { Make, ShowcaseStill } from "@/components/landing/make"
import { Models } from "@/components/landing/models"
import { Moves } from "@/components/landing/moves"
import { OpenSource } from "@/components/landing/open-source"
import { Reel } from "@/components/landing/reel"
import { Reveal } from "@/components/landing/reveal"
import { Steps } from "@/components/landing/steps"
import { Studios } from "@/components/landing/studios"
import { Who } from "@/components/landing/who"
import { Why } from "@/components/landing/why"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme"
import { buttonVariants } from "@/components/ui/button"

export default function LandingPage() {
  return (
    // One gradient down the whole page, so the colour only ever changes slowly.
    // Clipped, so nothing wide adds a sideways scroll.
    <div className="relative isolate flex min-h-full shrink-0 flex-col overflow-x-clip bg-[linear-gradient(var(--background),var(--background)_18%,var(--band)_40%,var(--background)_60%,var(--band)_80%,var(--background))]">
      {/* Lens lines behind every section. Fixed, so they are one unbroken
          field that lines up with the hero's and costs nothing to scroll. */}
      <div aria-hidden="true" className="lens-texture pointer-events-none fixed inset-0 -z-10" />
      <header className="absolute inset-x-0 top-0 z-50 mx-auto flex h-18 max-w-page items-center justify-between gap-3 px-4 sm:px-6 lg:px-12">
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
        <Reel />
        <div className="mx-auto w-full max-w-page">
          <ShowcaseStill />
          <Make />
          <Moves />
          <Ideas />
        </div>
        <Studios />
        <div className="mx-auto w-full max-w-page">
          <Who />
          <Models />
          <Steps />
          <Why />
          <OpenSource />
          <Faq />
        </div>
        <Closing />
      </main>
      <Footer />
      <Reveal />
    </div>
  )
}
