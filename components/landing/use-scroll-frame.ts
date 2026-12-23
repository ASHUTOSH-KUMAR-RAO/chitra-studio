"use client"

import { useLayoutEffect } from "react"

/**
 * Runs `draw` once per frame while the page scrolls or resizes. It writes to the
 * DOM directly, so scrolling never re-renders React and never gets locked.
 */
export function useScrollFrame(draw: () => void) {
  // A layout effect, so it stops in the same step that the page's elements go.
  useLayoutEffect(() => {
    let frame = 0
    const run = () => {
      frame = 0
      draw()
    }
    const wake = () => {
      frame ||= requestAnimationFrame(run)
    }
    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", wake)
    wake()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", wake)
    }
  }, [draw])
}

export const clamp = (value: number) => Math.max(0, Math.min(1, value))
export const lerp = (from: number, to: number, at: number) => from + (to - from) * at
/** Eases in and out, the same in both scroll directions. */
export const ease = (value: number) => value * value * (3 - 2 * value)
/** How far `from`..`to` has been travelled by `value`, eased. */
export const span = (value: number, from: number, to: number) => ease(clamp((value - from) / (to - from)))
