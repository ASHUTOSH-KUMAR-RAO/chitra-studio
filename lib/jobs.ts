"use client"

import { useEffect, useSyncExternalStore } from "react"

import { authClient } from "@/lib/auth-client"
import type { GenerationKind, GenerationSettings, Job } from "@/lib/generation"

export type { Job }

const EMPTY: Job[] = []

const jobs = new Map<GenerationKind, Job[]>()
const listeners = new Set<() => void>()
/** Only the latest load of a kind may write, so a slow one cannot undo a newer one. */
const latestLoad = new Map<GenerationKind, number>()

function setJobs(kind: GenerationKind, next: Job[]) {
  jobs.set(kind, next)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function bump(kind: GenerationKind) {
  const load = (latestLoad.get(kind) ?? 0) + 1
  latestLoad.set(kind, load)
  return load
}

/** Reloads the user's generations of one kind from the server. */
export async function refreshJobs(kind: GenerationKind) {
  const load = bump(kind)
  // A first load that fails still ends, on an empty list.
  const settle = () => {
    if (load === latestLoad.get(kind) && !jobs.has(kind)) setJobs(kind, EMPTY)
  }
  try {
    const response = await fetch(`/api/generations?kind=${kind}`)
    if (!response.ok) return settle()
    const result: { jobs: Job[] } = await response.json()
    if (load === latestLoad.get(kind)) setJobs(kind, result.jobs)
  } catch {
    // Offline or interrupted; the jobs already shown stay as they are.
    settle()
  }
}

/** Called when a run ends: its result is now on the server. */
export function settleJobs(kind: GenerationKind) {
  void refreshJobs(kind)
}

/** The signed-in user's generations of one kind, newest first. */
export function useJobs(kind: GenerationKind) {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user.id

  useEffect(() => {
    // Nothing is known about the list until the session is.
    if (isPending) return
    if (userId) {
      void refreshJobs(kind)
    } else {
      bump(kind)
      setJobs(kind, EMPTY)
    }
  }, [userId, isPending, kind])

  return useSyncExternalStore(
    subscribe,
    () => jobs.get(kind) ?? EMPTY,
    () => EMPTY
  )
}

/** True until the first load of a kind has ended. Use beside `useJobs`. */
export function useJobsLoading(kind: GenerationKind) {
  return useSyncExternalStore(
    subscribe,
    () => !jobs.has(kind),
    () => true
  )
}

export class StartError extends Error {}

/** Starts a generation. Rejects with a readable message if it cannot start. */
export async function startJob(settings: GenerationSettings) {
  const response = await fetch("/api/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  })
  const result: { job?: Job; error?: string } = await response
    .json()
    .catch(() => ({}))

  if (!response.ok || !result.job) {
    throw new StartError(result.error ?? "Could not start the generation.")
  }

  bump(settings.kind)
  setJobs(settings.kind, [result.job, ...(jobs.get(settings.kind) ?? EMPTY)])
}

/**
 * Deletes a generation and its files. A pending one has its run
 * cancelled.
 */
export async function removeJob(kind: GenerationKind, id: string) {
  bump(kind)
  setJobs(
    kind,
    (jobs.get(kind) ?? EMPTY).filter((job) => job.id !== id)
  )

  const response = await fetch(`/api/generations/${id}`, {
    method: "DELETE",
  }).catch(() => null)
  // Put it back if the server still has it.
  if (!response?.ok) void refreshJobs(kind)
}
