"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"

import { Link } from "@/components/landing/link"
import { Photo, StockNote } from "@/components/landing/photo"
import { clipUrl, type PhotoId } from "@/lib/media"
import { presets, type Preset } from "@/lib/presets"
import { cn } from "@/lib/utils"
import { selectPreset } from "@/lib/video-draft"

const SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"

/**
 * A still until it is played: by pointing at it, by keyboard focus, or by a
 * tap. The clip loads only then; without one the photo moves instead.
 */
function Card({ preset }: { preset: Preset }) {
  const card = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [missing, setMissing] = useState(false)
  const clip = clipUrl(preset.slug)

  /** Pointing and focus are not a request to see motion; a press is. */
  function hint() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true)
  }

  // A tapped card stops once it has been scrolled away.
  useEffect(() => {
    if (!playing) return
    const sight = new IntersectionObserver(([entry]) => !entry.isIntersecting && setPlaying(false))
    sight.observe(card.current!)
    return () => sight.disconnect()
  }, [playing])

  return (
    <div
      ref={card}
      onPointerEnter={(event) => event.pointerType === "mouse" && hint()}
      onPointerLeave={(event) => event.pointerType === "mouse" && setPlaying(false)}
      className="flex flex-col gap-2"
    >
      <button
        type="button"
        aria-pressed={playing}
        aria-label={`Play the ${preset.name} move`}
        onClick={() => setPlaying(!playing)}
        onFocus={(event) => event.target.matches(":focus-visible") && hint()}
        onBlur={() => setPlaying(false)}
        data-move={preset.slug}
        data-playing={playing || undefined}
        className="move relative block aspect-4/3 cursor-pointer overflow-hidden rounded-xl bg-media"
      >
        {preset.slug === "dolly-zoom" ? (
          <>
            {(["background", "subject"] as const).map((layer) => (
              <Image
                key={layer}
                src={`/media/move-dolly-zoom-${layer}.webp`}
                alt=""
                fill
                sizes={SIZES}
                className={cn("object-cover", layer === "background" && "move-far")}
              />
            ))}
          </>
        ) : (
          <Photo id={`move-${preset.slug}` as PhotoId} sizes={SIZES} className="move-photo" />
        )}
        {playing && clip && !missing && (
          <video
            src={clip}
            muted
            loop
            playsInline
            autoPlay
            preload="none"
            aria-hidden="true"
            onError={() => setMissing(true)}
            className="absolute inset-0 size-full object-cover"
          />
        )}
      </button>
      <Link href="/video" onClick={() => selectPreset(preset.slug)} className="group flex flex-col rounded-md">
        <span className="font-semibold group-hover:text-primary">{preset.name}</span>
        <span className="text-sm/6 text-muted-foreground first-letter:uppercase">
          {preset.direction.split(": ")[1] ?? "No added camera direction."}
        </span>
      </Link>
    </div>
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
          {presets.length} presets for video. Point at a picture, focus it or tap it to play the move; choose its name to use it.
        </p>
        <StockNote text="Stock photos and clips, not AI output." />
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
