"use client"

import { useState } from "react"
import Link from "next/link"

import { Section } from "@/components/settings/section"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { changeKey, useApiKey, type KeyResult, type SavedKey } from "@/lib/api-key"
import { authClient } from "@/lib/auth-client"
import { CREATE_KEY_URL } from "@/lib/links"

type Action = "save" | "test" | "remove"

const DONE: Record<Action, string> = {
  save: "Key saved.",
  test: "AI Gateway accepted the key.",
  remove: "Key removed.",
}

const addedOn = (time: number) =>
  new Date(time).toLocaleDateString(undefined, { dateStyle: "medium" })

function KeyForm({ userId, saved }: { userId: string; saved: SavedKey }) {
  const [value, setValue] = useState("")
  const [busy, setBusy] = useState<Action | null>(null)
  const [outcome, setOutcome] = useState<{ action: Action; result: KeyResult } | null>(null)
  /** Set while the user is asked to confirm, with the number of running jobs. */
  const [confirm, setConfirm] = useState<{ action: Action; running: number } | null>(null)

  async function run(action: Action, confirmed = false) {
    setBusy(action)
    setOutcome(null)
    const result = await changeKey(
      userId,
      action === "remove" && confirmed ? "/api/key?confirm=1" : "/api/key",
      action === "save"
        ? {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ apiKey: value, confirm: confirmed }),
          }
        : { method: action === "test" ? "POST" : "DELETE" }
    )
    setBusy(null)

    if (!result.ok && result.running) {
      setConfirm({ action, running: result.running })
      return
    }
    setConfirm(null)
    // The key is kept in the field only until it is saved.
    if (result.ok && action !== "test") setValue("")
    setOutcome({ action, result })
  }

  const noCredit = outcome?.result.ok && outcome.result.hasCredit === false
  const jobs = confirm?.running === 1 ? "1 generation is" : `${confirm?.running} generations are`

  return (
    <div className="flex flex-col gap-3">
      {saved && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
          <p className="text-[13px]/4.75">
            <span className="font-mono">•••• {saved.last4}</span>
            <span className="text-muted-foreground"> · Added {addedOn(saved.addedAt)}</span>
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="lg" disabled={busy !== null} onClick={() => run("test")}>
              {busy === "test" && <Spinner data-icon="inline-start" />}
              Test
            </Button>
            <Button variant="destructive" size="lg" disabled={busy !== null} onClick={() => run("remove")}>
              {busy === "remove" && <Spinner data-icon="inline-start" />}
              Remove
            </Button>
          </div>
        </div>
      )}

      <form
        className="flex flex-col gap-1.5"
        onSubmit={(event) => {
          event.preventDefault()
          void run("save")
        }}
      >
        <Label htmlFor="api-key">{saved ? "New AI Gateway key" : "AI Gateway key"}</Label>
        <div className="flex gap-2 max-sm:flex-col">
          <Input
            id="api-key"
            type="password"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="new-password"
            spellCheck={false}
            required
            className="h-10 flex-1"
          />
          <Button type="submit" disabled={busy !== null || !value.trim()} className="h-10 px-4 font-semibold">
            {busy === "save" && <Spinner data-icon="inline-start" />}
            {saved ? "Replace key" : "Save key"}
          </Button>
        </div>
      </form>

      <p className="text-[13px]/4.75 text-muted-foreground">
        Give the key its own budget and an expiry date.{" "}
        <a href={CREATE_KEY_URL} target="_blank" rel="noreferrer" className="underline underline-offset-3 hover:text-foreground">
          Create a key on Vercel
        </a>
        . The key is stored encrypted, but whoever runs this app can technically read it.
      </p>

      <div role="status" className="text-[13px]/4.75 empty:hidden">
        {outcome && !outcome.result.ok && <p className="text-destructive">{outcome.result.error}</p>}
        {outcome?.result.ok && <p>{DONE[outcome.action]}</p>}
        {noCredit && (
          <p className="text-destructive">
            Warning: this account has no credit. Generations will fail until you add some.
          </p>
        )}
      </div>

      <Dialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirm?.action === "remove" ? "Remove your key?" : "Replace your key?"}
            </DialogTitle>
            <DialogDescription>
              {jobs} still running or waiting. They will fail, and AI Gateway may
              still charge the old key for work it has already started.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Keep current key
            </Button>
            <Button
              variant="destructive"
              disabled={busy !== null}
              onClick={() => confirm && run(confirm.action, true)}
            >
              {busy !== null && <Spinner data-icon="inline-start" />}
              {confirm?.action === "remove" ? "Remove anyway" : "Replace anyway"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function ApiKeySection() {
  const { data: session, isPending } = authClient.useSession()
  const saved = useApiKey()

  return (
    <Section
      title="API key"
      description="Your generations run on your own Vercel AI Gateway key, and Vercel bills you for them."
    >
      {isPending || (session && saved === undefined) ? (
        <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <Spinner />
          Loading your key
        </p>
      ) : session ? (
        <KeyForm key={session.user.id} userId={session.user.id} saved={saved ?? null} />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-[13px]/4.75">Sign in to add your key.</p>
          <Link href="/sign-in" className={buttonVariants({ size: "lg" })}>
            Sign in
          </Link>
        </div>
      )}
    </Section>
  )
}
