import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { connection } from "next/server"

import { AuthForm } from "@/components/auth-form"
import { AuthScreen } from "@/components/auth-screen"
import { Spinner } from "@/components/ui/spinner"
import { googleCredentials, signUpAllowed } from "@/lib/auth"

export const metadata: Metadata = { title: "Sign up" }

async function SignUp() {
  // Read the environment per request, not once at build time.
  await connection()

  if (!signUpAllowed()) {
    return (
      <p className="text-sm text-muted-foreground">
        Sign-up is closed.{" "}
        <Link href="/sign-in" className="underline">
          Sign in
        </Link>
      </p>
    )
  }
  return <AuthForm mode="sign-up" google={googleCredentials() !== null} />
}

export default function SignUpPage() {
  return (
    <AuthScreen>
      <Suspense fallback={<Spinner className="size-6" />}>
        <SignUp />
      </Suspense>
    </AuthScreen>
  )
}
