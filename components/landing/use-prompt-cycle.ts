"use client"

import { useEffect, useState } from "react"

import { HERO } from "@/lib/media"

/**
 * Types the example prompts in turn. Starts on the first one, fully typed, which
 * is also what reduced motion keeps.
 */
export function usePromptCycle(running: boolean) {
  const [{ index, length }, set] = useState({ index: 0, length: HERO[0].prompt.length as number })

  useEffect(() => {
    if (!running || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const full = HERO[index].prompt.length
    const timer = window.setTimeout(
      () => {
        if (length < full) set({ index, length: length + 1 })
        else set({ index: (index + 1) % HERO.length, length: 1 })
      },
      length < full ? 70 : 3200
    )
    return () => window.clearTimeout(timer)
  }, [running, index, length])

  return { index, text: HERO[index].prompt.slice(0, length) }
}
