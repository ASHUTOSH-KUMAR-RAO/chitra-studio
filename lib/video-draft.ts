"use client"

import { useSyncExternalStore } from "react"

import { DEFAULT_PRESET, getPreset, type PresetSlug } from "@/lib/presets"

/**
 * The preset and prompt for the next video. They live outside React because the
 * control rail and the panels beside it are different routes that share them.
 */
let slug: PresetSlug = DEFAULT_PRESET.slug
const listeners = new Set<() => void>()

export function selectPreset(next: PresetSlug) {
  slug = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSelectedPreset() {
  const current = useSyncExternalStore(
    subscribe,
    () => slug,
    () => DEFAULT_PRESET.slug
  )
  return getPreset(current) ?? DEFAULT_PRESET
}

let prompt = ""

export function setVideoPrompt(next: string) {
  prompt = next
  listeners.forEach((listener) => listener())
}

export function useVideoPrompt() {
  return useSyncExternalStore(
    subscribe,
    () => prompt,
    () => ""
  )
}
