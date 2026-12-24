import { Suspense } from "react"
import type { Metadata } from "next"
import { connection } from "next/server"

import { AuthForm } from "@/components/auth-form"
import { AuthScreen } from "@/components/auth-screen"
import { Spinner } from "@/components/ui/spinner"
import { googleCredentials } from "@/lib/auth"

export const metadata: Metadata = { title: "Sign in" }

async function SignIn() {
  // Read the environment per request, not once at build time.
  await connection()
  return <AuthForm mode="sign-in" google={googleCredentials() !== null} />
}

export default function SignInPage() {
  return (
    <AuthScreen>
      <Suspense fallback={<Spinner className="size-6" />}>
        <SignIn />
      </Suspense>
    </AuthScreen>
  )
}
