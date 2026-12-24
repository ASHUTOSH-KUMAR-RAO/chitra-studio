"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { REPO_URL } from "@/lib/links"
import { cn } from "@/lib/utils"

// The quick start from the README.
const COMMANDS = `git clone ${REPO_URL}.git
cd chitra-studio
npm ci
cp .env.example .env.local
# set BETTER_AUTH_SECRET and BYOK_MASTER_KEYS in .env.local
docker compose up -d --wait
npm run db:migrate
npm run dev`

export function OpenSource() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  async function copy() {
    try {
      await navigator.clipboard.writeText(COMMANDS)
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
    window.setTimeout(() => setStatus("idle"), 2000)
  }

  return (
    <section aria-labelledby="open-title" className="grid items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-12">
      <div data-reveal className="flex flex-col gap-6">
        <h2 id="open-title" className="font-display text-[clamp(2.5rem,6vw,6rem)]/[1.15]">
          Free and open source.
        </h2>
        <p className="max-w-[48ch] text-lg/8 text-muted-foreground">
          The app costs nothing. AI generation does: you add your own AI Gateway
          key, and Vercel bills you for what you generate. Storage and hosting
          are paid by whoever runs this copy of the app.
        </p>
      </div>

      <div data-reveal className="flex min-w-0 flex-col gap-4">
        <div className="overflow-clip rounded-2xl bg-media text-media-foreground">
          <div className="flex items-center justify-between gap-3 border-b border-media-line px-4 py-2">
            <p className="text-sm font-semibold">Quick start</p>
            <Button variant="ghost" size="sm" onClick={copy} className="text-media-foreground hover:bg-media-raised hover:text-media-foreground">
              {status === "copied" ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
              <span aria-live="polite">
                {status === "copied" ? "Copied" : status === "failed" ? "Select and copy" : "Copy"}
              </span>
            </Button>
          </div>
          <pre tabIndex={0} aria-label="Quick start commands" className="overflow-x-auto p-4 text-[13px]/6">
            <code>{COMMANDS}</code>
          </pre>
        </div>
        <a href={REPO_URL} className={cn(buttonVariants({ variant: "outline" }), "h-11 self-start rounded-[10px] px-5 font-semibold")}>
          View the code on GitHub
        </a>
      </div>
    </section>
  )
}
