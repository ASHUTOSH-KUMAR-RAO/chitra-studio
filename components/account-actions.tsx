import { Suspense } from "react"
import {
  OrganizationSwitcher,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs"

import { Button } from "@/components/ui/button"

/**
 * Sign-in for visitors; organization and account for
 * members. Shared by the top navbar and the studio shell, which has none.
 */
export function AccountActions() {
  return (
    <>
      {/* Auth state is read from the request, so it streams in. */}
      <Suspense>
        <Show when="signed-out">
          <SignInButton>
            <Button variant="ghost" size="lg" className="px-3.5 font-semibold">
              Sign in
            </Button>
          </SignInButton>
          <SignUpButton>
            <Button size="lg" className="px-3.5 font-semibold">
              Sign up
            </Button>
          </SignUpButton>
        </Show>
        <Show when="signed-in">
          <OrganizationSwitcher
            hidePersonal
            afterCreateOrganizationUrl="/"
            afterSelectOrganizationUrl="/"
          />
          <UserButton />
        </Show>
      </Suspense>
    </>
  )
}
