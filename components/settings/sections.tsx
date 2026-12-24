"use client"

import { useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { authClient } from "@/lib/auth-client"

function Section({
  title,
  description,
  badge,
  children,
}: {
  title: string
  description: string
  badge?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-2 text-base/6 font-semibold">
          {title}
          {badge && <Badge variant="outline">{badge}</Badge>}
        </h2>
        <p className="text-[13px]/4.75 text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}

function ProfileForm({ name, email }: { name: string; email: string }) {
  const [value, setValue] = useState(name)
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle")
  const next = value.trim()

  async function save(event: React.SyntheticEvent) {
    event.preventDefault()
    setState("saving")
    // Better Auth's own endpoint for the signed-in user's profile.
    const { error } = await authClient.updateUser({ name: next }).catch(() => ({ error: true }))
    setState(error ? "failed" : "saved")
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={value}
          maxLength={80}
          autoComplete="name"
          required
          onChange={(event) => {
            setValue(event.target.value)
            setState("idle")
          }}
          className="h-10"
        />
      </div>
      <p className="text-[13px]/4.75 text-muted-foreground">Signed in as {email}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={state === "saving" || !next || next === name} className="px-4 font-semibold">
          {state === "saving" && <Spinner data-icon="inline-start" />}
          Save name
        </Button>
        <p role="status" className="text-[13px]/4.75">
          {state === "saved" && "Saved."}
          {state === "failed" && <span className="text-destructive">Could not save. Try again.</span>}
        </p>
      </div>
    </form>
  )
}

export function ProfileSection() {
  const { data: session, isPending } = authClient.useSession()

  return (
    <Section title="Profile" description="The name shown in the header.">
      {isPending ? (
        <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <Spinner />
          Loading your profile
        </p>
      ) : session ? (
        <ProfileForm key={session.user.id} name={session.user.name} email={session.user.email} />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-[13px]/4.75">Sign in to change your name.</p>
          <Link href="/sign-in" className={buttonVariants({ size: "lg" })}>
            Sign in
          </Link>
        </div>
      )}
    </Section>
  )
}

const THEMES = [
  { id: "system", name: "System", icon: MonitorIcon },
  { id: "light", name: "Light", icon: SunIcon },
  { id: "dark", name: "Dark", icon: MoonIcon },
] as const

// The theme script (components/theme.tsx) keeps the choice on <html>.
function subscribeTheme(changed: () => void) {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] })
  return () => observer.disconnect()
}

export function ThemeSection() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme ?? "system",
    () => undefined
  )

  return (
    <Section title="Theme" description="Saved on this device. System follows your computer.">
      <ToggleGroup
        value={theme ? [theme] : []}
        onValueChange={([next]) => next && window.setTheme(next as (typeof THEMES)[number]["id"])}
        variant="outline"
        spacing={2}
        aria-label="Theme"
        className="w-full"
      >
        {THEMES.map(({ id, name, icon: Icon }) => (
          <ToggleGroupItem
            key={id}
            value={id}
            className="h-11 flex-1 gap-2 rounded-[12px] text-[13px] font-semibold aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-primary"
          >
            <Icon aria-hidden="true" className="size-4" />
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Section>
  )
}

/** A placeholder only: nothing is read, sent or stored. */
export function ApiKeySection() {
  return (
    <Section
      title="API key"
      badge="Not active yet"
      description="Using your own provider key is planned. For now, generations use the key set up on this server."
    >
      <fieldset disabled className="flex flex-col gap-1.5">
        <Label htmlFor="api-key">AI Gateway key</Label>
        <div className="flex gap-2 max-sm:flex-col">
          <Input id="api-key" type="password" placeholder="Not active yet" autoComplete="off" className="h-10 flex-1" />
          <Button type="button" variant="secondary" disabled className="h-10 px-4">
            Save key
          </Button>
        </div>
      </fieldset>
    </Section>
  )
}
