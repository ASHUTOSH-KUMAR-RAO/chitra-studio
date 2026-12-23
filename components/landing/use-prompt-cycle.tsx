"use client"

import { useEffect, useState } from "react"

import { HERO } from "@/lib/media"

/**
 * Types the example prompts in turn. Starts on the first one, fully typed, which
 * is also what reduced motion keeps. Only this line re-renders per letter.
 */
export function PromptLine({ running, caret, onIndex }: { running: boolean; caret: boolean; onIndex: (index: number) => void }) {
  const [{ index, length }, set] = useState({ index: 0, length: HERO[0].prompt.length as number })

  useEffect(() => {
    if (!running || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const full = HERO[index].prompt.length
    const timer = window.setTimeout(
      () => {
        if (length < full) return set({ index, length: length + 1 })
        const next = (index + 1) % HERO.length
        set({ index: next, length: 1 })
        onIndex(next)
      },
      length < full ? 70 : 3200
    )
    return () => window.clearTimeout(timer)
  }, [running, index, length, onIndex])

  return (
    <p aria-hidden="true" className="flex min-h-11 items-center rounded-[10px] border bg-background px-4 text-left text-base">
      {HERO[index].prompt.slice(0, length)}
      {caret && <span className="ml-0.5 h-5 w-px bg-primary motion-reduce:hidden" />}
    </p>
  )
}
