"use client"

import Link from "next/link"

import { EXAMPLES, SceneArt } from "@/components/art/scenes"
import { setVideoPrompt } from "@/lib/video-draft"

/** Explore's prompts: picking one opens Create Video with it filled in. */
export function PromptRail() {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-3">
      {EXAMPLES.map((example, index) => (
        <li key={example.id}>
          <Link
            href="/video"
            onClick={() => setVideoPrompt(example.prompt)}
            className="group flex flex-col overflow-clip rounded-xl bg-media text-media-foreground"
          >
            <SceneArt index={index} className="aspect-16/9 w-full" />
            <span className="px-3 py-2.5 text-[13px]/4 font-semibold group-hover:text-media-accent">
              {example.prompt}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
