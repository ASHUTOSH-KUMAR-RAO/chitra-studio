import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"

import { getDb, schema } from "@/lib/db"

/** Google sign-in is offered only when both variables are set. */
export function googleCredentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  return clientId && clientSecret ? { clientId, clientSecret } : null
}

/** New accounts are refused unless this is switched on. */
export function signUpAllowed() {
  return process.env.ALLOW_SIGNUP === "true"
}

/** The app never calls Google after sign-in, so the ID token is not kept. */
async function dropIdToken<T extends { idToken?: string | null }>(account: T) {
  return { data: { ...account, idToken: null } }
}

const SIGN_IN_LIMIT = { window: 60, max: 5 }

/** Reads BETTER_AUTH_SECRET and BETTER_AUTH_URL from the environment. */
export function createAuth() {
  const disableSignUp = !signUpAllowed()
  const google = googleCredentials()

  return betterAuth({
    database: drizzleAdapter(getDb(), { provider: "pg", schema }),
    emailAndPassword: { enabled: true, disableSignUp },
    socialProviders: google ? { google: { ...google, disableSignUp } } : {},
    account: { encryptOAuthTokens: true },
    databaseHooks: {
      account: {
        create: { before: dropIdToken },
        update: { before: dropIdToken },
      },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": SIGN_IN_LIMIT,
        "/sign-up/email": SIGN_IN_LIMIT,
      },
    },
  })
}

let instance: ReturnType<typeof createAuth> | undefined

/** Created on first use, so a build needs no database or secret. */
export function getAuth() {
  return (instance ??= createAuth())
}
