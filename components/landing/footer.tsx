import Link from "next/link"

import { LensLines } from "@/components/landing/lens-lines"
import { ThemeToggle } from "@/components/theme"
import { REPO_URL } from "@/lib/links"

const COLUMNS: [string, [string, string][]][] = [
  ["Product", [["Explore", "/explore"], ["Video", "/video"], ["Image", "/image"], ["Audio", "/audio"]]],
  ["Studios", [["All studios", "/studios"], ["Cinema", "/studios/cinema"], ["Lipsync", "/studios/lipsync"], ["Marketing", "/studios/marketing"]]],
  ["Resources", [["GitHub", REPO_URL], ["Quick start", `${REPO_URL}#quick-start`], ["Report a security issue", `${REPO_URL}/security`]]],
  ["Legal", [["MIT licence", `${REPO_URL}/blob/main/LICENSE`]]],
]

export function Footer() {
  return (
    <footer className="flex flex-col gap-12 pb-4">
      {/* Where the lens closes: its bend flattens into straight lines. */}
      <LensLines straighten radius={0.9} className="h-40 w-full" />

      <div className="grid grid-cols-2 gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-12">
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title} className="flex flex-col items-start gap-3">
            <h2 className="text-sm font-semibold">{title}</h2>
            {links.map(([label, href]) =>
              href.startsWith("/") ? (
                <Link key={label} href={href} className="rounded-sm text-sm text-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              ) : (
                <a key={label} href={href} className="rounded-sm text-sm text-muted-foreground hover:text-foreground">
                  {label}
                </a>
              )
            )}
          </nav>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t px-4 pt-4 sm:px-6 lg:px-12">
        <p className="text-sm text-muted-foreground">© 2026 Antonio Erdeljac and Ashutosh Kumar Rao</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          Theme
          <ThemeToggle />
        </div>
      </div>

      <svg viewBox="0 0 1000 176" aria-hidden="true" className="w-full px-4 sm:px-6 lg:px-12">
        <text x="0" y="140" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="166" fill="currentColor" className="font-display">
          Chitra Studio
        </text>
      </svg>
    </footer>
  )
}
