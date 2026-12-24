"use client"

import { ErrorScreen } from "@/components/error-screen"

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <ErrorScreen error={error} retry={retry} />
    </main>
  )
}
