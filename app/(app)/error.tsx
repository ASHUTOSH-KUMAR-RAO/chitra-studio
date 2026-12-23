"use client"

import { ErrorScreen } from "@/components/error-screen"

/** Inside the app the header and tab bar stay, so there is a way out. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} />
}
