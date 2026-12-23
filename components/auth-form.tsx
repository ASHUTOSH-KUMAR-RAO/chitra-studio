"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"

const COPY = {
  "sign-in": {
    title: "Sign in",
    other: { href: "/sign-up", text: "Create an account" },
  },
  "sign-up": {
    title: "Sign up",
    other: { href: "/sign-in", text: "I already have an account" },
  },
}

const GOOGLE_ERROR =
  "Google sign-in failed. New accounts may be closed, or this email may already use a password."

export function AuthForm({
  mode,
  google,
}: {
  mode: keyof typeof COPY
  google: boolean
}) {
  const failedRedirect = useSearchParams().has("error")
  const [error, setError] = useState(failedRedirect ? GOOGLE_ERROR : null)
  const [busy, setBusy] = useState(false)
  const { title, other } = COPY[mode]

  // Not a form action: React would clear the fields after an error.
  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email"))
    const password = String(form.get("password"))

    setBusy(true)
    setError(null)
    const result =
      mode === "sign-up"
        ? await authClient.signUp.email({
            name: String(form.get("name")),
            email,
            password,
          })
        : await authClient.signIn.email({ email, password })

    if (result.error) {
      setError(result.error.message ?? "Something went wrong. Try again.")
      setBusy(false)
      return
    }
    // A full load, so every part of the app sees the new session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/explore")
  }

  async function signInWithGoogle() {
    setError(null)
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/explore",
      errorCallbackURL: "/sign-in",
    })
    if (error) setError(error.message ?? GOOGLE_ERROR)
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 px-4">
      <h1 className="font-heading text-2xl font-bold">{title}</h1>

      <form method="post" onSubmit={submit} className="flex flex-col gap-3">
        {mode === "sign-up" && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" autoComplete="name" required />
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            minLength={mode === "sign-up" ? 8 : undefined}
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" disabled={busy}>
          {title}
        </Button>
      </form>

      {google && (
        <Button variant="outline" size="lg" onClick={signInWithGoogle}>
          Continue with Google
        </Button>
      )}

      <Link href={other.href} className="text-sm text-muted-foreground underline">
        {other.text}
      </Link>
    </div>
  )
}
