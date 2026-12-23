"use client"

import { useCallback, useRef } from "react"
import { DownloadIcon } from "lucide-react"

import { Photo, StockNote } from "@/components/landing/photo"
import { clamp, useScrollFrame } from "@/components/landing/use-scroll-frame"
import { formatUsd, VIDEO_MODELS } from "@/lib/catalog"

const model = VIDEO_MODELS.find((candidate) => candidate.name === "Wan 3.0")!
const cost = formatUsd(5 * model.usdPerSecond("720p", true))

// Pictures of the app's own controls. They do nothing, so none can be focused.
const STEPS = [
  {
    title: "Write a prompt",
    text: "Describe the shot, or start from an image.",
    piece: (
      <div className="w-full rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">Prompt</p>
        <p className="mt-2 pb-8 text-sm">A lighthouse at dusk</p>
      </div>
    ),
  },
  {
    title: "See the cost, then generate",
    text: "The estimate shows before anything starts.",
    piece: (
      <div className="flex w-full flex-col gap-2 rounded-xl border bg-card p-4 text-center">
        <p className="text-xs text-muted-foreground">
          {model.name} · 5s · 720p
        </p>
        <p className="rounded-[10px] bg-primary py-3 text-sm font-semibold text-primary-foreground">Generate</p>
        <p className="text-xs text-muted-foreground">Estimated cost: {cost}</p>
      </div>
    ),
  },
  {
    title: "Download",
    text: "Keep the file. It stays in your library too.",
    piece: (
      <div className="relative aspect-video w-full overflow-clip rounded-xl bg-media">
        <Photo id="download" sizes="320px" />
        <span className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-md bg-black/70 text-media-foreground">
          <DownloadIcon className="size-4" />
        </span>
      </div>
    ),
  },
]

/** Three moments on one line, which draws itself as the section arrives. */
export function Steps() {
  const list = useRef<HTMLOListElement>(null)

  const draw = useCallback(() => {
    const element = list.current!
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const top = element.getBoundingClientRect().top
    element.style.setProperty("--drawn", String(still ? 1 : clamp((window.innerHeight * 0.85 - top) / (window.innerHeight * 0.6))))
  }, [])

  useScrollFrame(draw, list)

  return (
    <section aria-labelledby="steps-title" className="flex flex-col gap-10 py-16">
      <h2 id="steps-title" data-reveal="zoom" className="px-4 text-center font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
        How it works
      </h2>
      <ol ref={list} className="relative grid gap-12 px-4 max-lg:pl-12 sm:px-6 max-lg:sm:pl-14 lg:grid-cols-3 lg:gap-16 lg:px-12">
        {/* Down the side on a phone, straight across the page on a wide screen. */}
        <li aria-hidden="true" className="absolute top-0 bottom-0 left-6 w-0.5 origin-top scale-y-(--drawn) bg-primary lg:top-24 lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto lg:origin-left lg:scale-x-(--drawn) lg:scale-y-100" />
        {STEPS.map((step, at) => (
          <li key={step.title} data-reveal style={{ "--late": at * 8 } as React.CSSProperties} className="relative flex flex-col gap-5 lg:items-center lg:text-center">
            <div aria-hidden="true" className="flex w-full max-w-80 items-center lg:h-48">
              {step.piece}
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg/7 font-semibold">{step.title}</h3>
              <p className="text-sm/6 text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="px-4 text-center sm:px-6 lg:px-12">
        <StockNote />
      </div>
    </section>
  )
}
