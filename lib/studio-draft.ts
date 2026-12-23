"use client"

import { useLayoutEffect } from "react"

/**
 * What Explore picked for a studio before opening it. Like the video preset
 * in `lib/video-draft.ts`, it lives outside React because Explore and the
 * studio are different routes; the studio reads it once, as it mounts.
 */
const picks: { genre?: string; format?: string } = {}

export function pickGenre(id: string) {
  picks.genre = id
}

export function pickedGenre() {
  return picks.genre
}

export function pickFormat(id: string) {
  picks.format = id
}

export function pickedFormat() {
  return picks.format
}

/** The tools whose prompt box the landing page can fill. Video has its own draft. */
export type PromptTool = "image" | "audio" | "cinema" | "lipsync" | "marketing"

const prompts: Partial<Record<PromptTool, string>> = {}

export function pickPrompt(tool: PromptTool, text: string) {
  prompts[tool] = text
}

/** The waiting prompt, once. */
export function takePrompt(tool: PromptTool) {
  const text = prompts[tool]
  delete prompts[tool]
  return text
}

/**
 * Puts a waiting prompt into a tool's box. An effect, not initial state: a route
 * the reader has already visited keeps its state and only runs effects again.
 */
export function usePickedPrompt(tool: PromptTool, fill: (text: string) => void) {
  useLayoutEffect(() => {
    const text = takePrompt(tool)
    if (text !== undefined) fill(text)
  }, [tool, fill])
}
