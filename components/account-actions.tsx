"use client"

import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

async function signOut() {
  const { error } = await authClient.signOut()
  if (error) {
    window.alert("Could not sign out. Try again.")
    return
  }
  // A full load, so nothing of this account stays in memory.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/")
}

/**
 * Sign-in for visitors; account and sign-out for users. Shared by the top
 * navbar and the studio shell, which has none.
 */
export function AccountActions() {
  const { data: session, isPending } = authClient.useSession()
  if (isPending) return null

  if (!session) {
    return (
      <>
        <Link
          href="/sign-in"
          className={cn(
            buttonVariants({ variant: "ghost", size: "lg" }),
            "px-3.5 font-semibold"
          )}
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          className={cn(buttonVariants({ size: "lg" }), "px-3.5 font-semibold")}
        >
          Sign up
        </Link>
      </>
    )
  }

  return (
    <>
      <Link
        href="/settings"
        className="max-w-40 truncate rounded-sm text-[13px] text-subtle hover:text-foreground max-sm:hidden"
      >
        {session.user.name}
      </Link>
      <Button variant="ghost" size="lg" className="px-3.5 font-semibold" onClick={signOut}>
        Sign out
      </Button>
    </>
  )
}
