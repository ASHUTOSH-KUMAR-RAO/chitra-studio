"use client"

import { useEffect, useRef, useState } from "react"

import { PresetArt } from "@/components/art/preset-art"
import { DuskBack, DuskTower } from "@/components/art/scenes"
import { Link } from "@/components/landing/link"
import { presets, type Preset } from "@/lib/presets"
import { selectPreset } from "@/lib/video-draft"

/** The dusk in two layers, so each move can treat near and far differently. */
function Move({ slug }: { slug: string }) {
  return (
    <svg viewBox="40 60 320 288" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="move size-full" data-move={slug}>
      <g className="move-camera">
        <g className="move-far">
          <DuskBack />
        </g>
        <g className="move-near">
          <DuskTower />
        </g>
      </g>
    </svg>
  )
}

/** Still art marks the move; pointing at it, focusing it or, on touch, reaching it plays it. */
function Card({ preset }: { preset: Preset }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [playing, setPlaying] = useState(false)

  function play(on: boolean) {
    setPlaying(on && !matchMedia("(prefers-reduced-motion: reduce)").matches)
  }

  useEffect(() => {
    if (!matchMedia("(hover: none)").matches) return
    // A band across the middle of the screen, so only a card or two play at once.
    const sight = new IntersectionObserver(([entry]) => play(entry.isIntersecting), { rootMargin: "-35% 0px -35% 0px" })
    sight.observe(ref.current!)
    return () => sight.disconnect()
  }, [])

  return (
    <Link
      ref={ref}
      href="/video"
      onClick={() => selectPreset(preset.slug)}
      onPointerEnter={(event) => event.pointerType === "mouse" && play(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && play(false)}
      onFocus={() => play(true)}
      onBlur={() => play(false)}
      className="group flex flex-col gap-2 rounded-xl"
    >
      <span className="relative block aspect-4/3 overflow-hidden rounded-xl bg-media [content-visibility:auto]">
        <PresetArt slug={preset.slug} className="size-full" />
        {playing && (
          <span data-live className="absolute inset-0 animate-in fade-in">
            <Move slug={preset.slug} />
          </span>
        )}
      </span>
      <span className="flex flex-col">
        <span className="font-semibold group-hover:text-primary">{preset.name}</span>
        <span className="text-sm/6 text-muted-foreground first-letter:uppercase">
          {preset.direction.split(": ")[1] ?? "No added camera direction."}
        </span>
      </span>
    </Link>
  )
}

export function Moves() {
  return (
    <section aria-labelledby="moves-title" className="flex flex-col gap-8 px-4 py-16 sm:px-6 lg:px-12">
      <div data-reveal="left" className="flex flex-col gap-2">
        <h2 id="moves-title" className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
          Camera moves
        </h2>
        <p className="text-muted-foreground">
          {presets.length} presets for video. Point at one, or focus it, to play the move. Drawn in code, not AI output.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
        {presets.map((preset, at) => (
          <li key={preset.slug} data-reveal="zoom" style={{ "--late": (at % 4) * 6 } as React.CSSProperties}>
            <Card preset={preset} />
          </li>
        ))}
      </ul>
    </section>
  )
}
