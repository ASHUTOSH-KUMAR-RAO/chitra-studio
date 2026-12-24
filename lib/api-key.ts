"use client"

import { useEffect, useSyncExternalStore } from "react"

import { authClient } from "@/lib/auth-client"

/** All the browser ever learns about a saved key. */
export type SavedKey = { last4: string; addedAt: number } | null

/** Undefined until it is known, or if it could not be loaded. */
let state: { userId: string; key: SavedKey } | undefined
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function set(next: typeof state) {
  state = next
  listeners.forEach((listener) => listener())
}

export async function refreshKey(userId: string) {
  const response = await fetch("/api/key").catch(() => null)
  if (!response?.ok) return
  const { key }: { key: SavedKey } = await response.json()
  set({ userId, key })
}

/** The signed-in user's key status, or undefined while there is none to show. */
export function useApiKey(): SavedKey | undefined {
  const { data: session } = authClient.useSession()
  const userId = session?.user.id

  useEffect(() => {
    if (userId) void refreshKey(userId)
  }, [userId])

  const current = useSyncExternalStore(
    subscribe,
    () => state,
    () => undefined
  )
  // Never one user's status under another's session.
  return current && current.userId === userId ? current.key : undefined
}

export type KeyResult =
  | { ok: true; hasCredit?: boolean }
  | { ok: false; error: string; running?: number }

/** One change to, or test of, the saved key. */
export async function changeKey(userId: string, path: string, init: RequestInit): Promise<KeyResult> {
  const response = await fetch(path, init).catch(() => null)
  const result: { key?: SavedKey; hasCredit?: boolean; error?: string; running?: number } =
    (await response?.json().catch(() => null)) ?? {}

  if (!response?.ok || result.key === undefined) {
    return {
      ok: false,
      error: result.error ?? "Something went wrong. Try again.",
      running: result.running,
    }
  }
  set({ userId, key: result.key })
  return { ok: true, hasCredit: result.hasCredit }
}
