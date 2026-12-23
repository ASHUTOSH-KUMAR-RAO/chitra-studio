"use client"

import { useEffect, useSyncExternalStore } from "react"
import * as Sentry from "@sentry/nextjs"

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
  try {
    const response = await fetch(`/api/generations?kind=${kind}`)
    if (!response.ok) return
    const result: { jobs: Job[] } = await response.json()
    if (load === latestLoad.get(kind)) setJobs(kind, result.jobs)
  } catch {
    // Offline or interrupted; the jobs already shown stay as they are.
  }
}

/** Called when a run ends: its result is now on the server. */
export function settleJobs(kind: GenerationKind) {
  void refreshJobs(kind)
}

/** The signed-in user's generations of one kind, newest first. */
export function useJobs(kind: GenerationKind) {
  const userId = authClient.useSession().data?.user.id

  useEffect(() => {
    if (userId) {
      void refreshJobs(kind)
    } else {
      bump(kind)
      setJobs(kind, EMPTY)
    }
  }, [userId, kind])

  return useSyncExternalStore(
    subscribe,
    () => jobs.get(kind) ?? EMPTY,
    () => EMPTY
  )
}

export class StartError extends Error {}

/** Typing this as the prompt logs a demo warning to Sentry. */
const DEMO_PROMPT = "sentry demo"

/** Starts a generation. Rejects with a readable message if it cannot start. */
export async function startJob(settings: GenerationSettings) {
  if ("prompt" in settings && settings.prompt.trim().toLowerCase() === DEMO_PROMPT) {
    Sentry.logger.warn("Demo prompt submitted from the Generate button", {
      kind: settings.kind,
    })
  }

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
