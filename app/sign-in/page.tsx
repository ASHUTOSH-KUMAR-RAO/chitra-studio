import { Suspense } from "react"
import type { Metadata } from "next"
import { connection } from "next/server"

import { AuthForm } from "@/components/auth-form"
import { googleCredentials } from "@/lib/auth"

export const metadata: Metadata = { title: "Sign in" }

async function SignIn() {
  // Read the environment per request, not once at build time.
  await connection()
  return <AuthForm mode="sign-in" google={googleCredentials() !== null} />
}

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Suspense>
        <SignIn />
      </Suspense>
    </div>
  )
}
