"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button, buttonVariants } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { refreshKey, useApiKey } from "@/lib/api-key"
import { formatUsd } from "@/lib/catalog"
import { estimateUsd, type GenerationSettings } from "@/lib/generation"
import { StartError, startJob } from "@/lib/jobs"
import { captureClientError } from "@/lib/monitoring/client"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type GenerateButtonProps = {
  /** The request as it stands, or null while it is incomplete. */
  settings: GenerationSettings | null
  /** Estimated cost in USD to show while `settings` is still incomplete. */
  estimate?: number
  onStarted?: () => void
  /** What to add before it can start, shown while `settings` is null. */
  missing?: string
  /** Stacks the button, for the tall button in the image bar. */
  tall?: boolean
  /** A shorter button, for a button that sits in a toolbar. */
  inline?: boolean
  className?: string
}

/**
 * Starts a generation and shows its estimated provider cost. Visitors sign in
 * first, and a user with no API key is sent to add one.
 */
export function GenerateButton({
  settings,
  estimate,
  onStarted,
  missing,
  tall = false,
  inline = false,
  className,
}: GenerateButtonProps) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<StartError | null>(null)

  const cost = settings ? estimateUsd(settings) : estimate
  // Only a known "no key": while it loads, the server still refuses the job.
  const needsKey = useApiKey() === null

  async function generate() {
    if (!settings) return
    if (!session) {
      router.push("/sign-in")
      return
    }

    setStarting(true)
    setError(null)
    try {
      await startJob(settings)
      onStarted?.()
    } catch (cause) {
      // A StartError is the server saying no; anything else is a bug.
      if (!(cause instanceof StartError)) {
        captureClientError(cause, { source: "generate", kind: settings.kind })
      }
      // The key may have been removed in another tab.
      void refreshKey(session.user.id)
      setError(
        cause instanceof StartError
          ? cause
          : new StartError("Could not start the generation.")
      )
    } finally {
      setStarting(false)
    }
  }

  const look = cn(
    "mb-0.75 shrink-0 text-[15px] font-semibold shadow-[0_3px_0_var(--color-primary-shadow)]",
    // A neutral surface, so it reads as not ready rather than faded.
    "disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none",
    tall
      ? "rounded-[14px] max-sm:h-12 max-sm:gap-2.5 sm:h-auto sm:flex-1 sm:flex-col sm:gap-1"
      : cn("h-12 gap-2.5 rounded-[12px]", inline && "h-10.5 px-5.5")
  )

  return (
    <div className={cn("flex shrink-0 flex-col gap-2", tall && "sm:w-37.5", className)}>
      {needsKey ? (
        <Link href="/settings" className={cn(buttonVariants(), look)}>
          Add your API key
        </Link>
      ) : (
        <Button
          onClick={generate}
          // Until the session loads there is no telling whether to sign in or generate.
          disabled={isPending || starting || !settings}
          className={look}
        >
          {starting ? (
            <>
              <Spinner data-icon="inline-start" />
              Starting
            </>
          ) : (
            "Generate"
          )}
        </Button>
      )}

      {!needsKey && !settings && missing && (
        <p className="text-center text-xs/4.5 text-foreground">{missing}</p>
      )}
      {cost !== undefined && (
        <p className="text-center text-xs/4.5 text-muted-foreground">
          Estimated cost: {formatUsd(cost)}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs/4.5 text-destructive">
          {error.message}
        </p>
      )}
    </div>
  )
}
