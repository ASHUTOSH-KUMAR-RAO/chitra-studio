"use client"

import { ArrowUpRightIcon } from "lucide-react"

import { Link } from "@/components/landing/link"
import { pickFormat, pickPrompt } from "@/lib/studio-draft"
import { selectPreset, setVideoPrompt } from "@/lib/video-draft"

// Each one only fills a tool's form. Nothing is generated until you press Generate.
const IDEAS = [
  {
    title: "A shot with a camera move",
    tool: "Video",
    prompt: "A lighthouse at dusk, waves breaking on the rocks",
    href: "/video",
    fill: (prompt: string) => {
      selectPreset("dolly-zoom")
      setVideoPrompt(prompt)
    },
  },
  {
    title: "A product ad",
    tool: "Marketing Studio",
    prompt: "The bottle on wet stone in morning light, slow and premium",
    href: "/studios/marketing",
    fill: (prompt: string) => {
      pickFormat("product-shot")
      pickPrompt("marketing", prompt)
    },
  },
  {
    title: "A talking portrait",
    tool: "Lipsync Studio",
    // Short enough for the shortest clip.
    prompt: "Hi, I'm glad you're here. Let me show you around.",
    href: "/studios/lipsync",
    fill: (prompt: string) => pickPrompt("lipsync", prompt),
  },
  {
    title: "A poster still",
    tool: "Image",
    prompt: "A hand-painted poster of a city street in the rain, one orange umbrella",
    href: "/image",
    fill: (prompt: string) => pickPrompt("image", prompt),
  },
  {
    title: "A voiceover",
    tool: "Audio",
    prompt: "Every story starts with a single frame. This one starts at dusk.",
    href: "/audio",
    fill: (prompt: string) => pickPrompt("audio", prompt),
  },
  {
    title: "A film scene",
    tool: "Cinema Studio",
    prompt: "A night train pulls into an empty station and one passenger steps off",
    href: "/studios/cinema",
    fill: (prompt: string) => pickPrompt("cinema", prompt),
  },
]

export function Ideas() {
  return (
    <section aria-labelledby="ideas-title" className="flex flex-col gap-8 px-4 py-16 sm:px-6 lg:px-12">
      <div data-reveal="right" className="flex flex-col gap-2">
        <h2 id="ideas-title" className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
          Start from an idea
        </h2>
        <p className="text-muted-foreground">Open the right tool with the prompt filled in. Nothing runs until you say so.</p>
      </div>

      <ul className="grid gap-x-10 lg:grid-cols-2">
        {IDEAS.map((idea, at) => (
          <li key={idea.title} data-reveal={at % 2 ? "right" : "left"} className="border-t">
            <Link href={idea.href} onClick={() => idea.fill(idea.prompt)} className="group flex items-start justify-between gap-4 rounded-md py-5">
              <span className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">
                  {idea.title} · {idea.tool}
                </span>
                <span className="text-xl/8 font-medium group-hover:text-primary">{idea.prompt}</span>
              </span>
              <ArrowUpRightIcon aria-hidden="true" className="size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
