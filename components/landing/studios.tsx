"use client"

import { useCallback, useRef } from "react"
import Link from "next/link"

import { SceneArt } from "@/components/art/scenes"
import { clamp, useScrollFrame } from "@/components/landing/use-scroll-frame"
import { CINEMA_LENSES, LIPSYNC_VOICES, MARKETING_FORMATS } from "@/lib/studios"
import { cn } from "@/lib/utils"

// The same city through a wide cinema frame.
const cinemaArt = (
  <>
    <SceneArt index={1} className="size-full" />
    <div className="absolute inset-x-0 top-0 h-[11%] bg-black" />
    <div className="absolute inset-x-0 bottom-0 h-[11%] bg-black" />
    <div className="absolute inset-x-0 top-[38%] h-px bg-[#9fd4ff] opacity-60 shadow-[0_0_18px_6px_#4aa8ff]" />
  </>
)

const portraitArt = (
  <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="size-full">
    <path d="M0 0h400v250H0z" fill="#171717" />
    <path d="M90 250c6-52 36-70 70-76h30c34 6 64 24 70 76z" fill="#b4533a" />
    <ellipse cx="175" cy="112" rx="48" ry="62" fill="#e8c3a0" />
    <path d="M124 110c-6-60 30-76 56-74s52 22 46 70c-10-30-20-34-34-40-18 20-42 22-68 20z" fill="#2a2a2a" />
    <path d="M152 108h12M188 108h12" stroke="#2a2a2a" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="176" cy="145" rx="13" ry="7" fill="#7a2f22" />
    <g stroke="#f09a66" strokeWidth="5" strokeLinecap="round">
      {[12, 28, 46, 22, 38, 16, 8].map((h, i) => (
        <path key={i} d={`M${262 + i * 14} ${140 - h}v${h * 2}`} />
      ))}
    </g>
  </svg>
)

const productArt = (
  <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="size-full">
    <path d="M0 0h400v250H0z" fill="#1d1d1d" />
    <path d="M90 0h220l60 205H30z" fill="#f2f2f2" opacity="0.07" />
    <path d="M110 196h180v54H110z" fill="#3a3a3a" />
    <ellipse cx="200" cy="196" rx="90" ry="14" fill="#555" />
    <path d="M168 96q0-18 20-22V52h24v22q20 4 20 22v98h-64z" fill="#f09a66" />
    <path d="M186 40h28v16h-28z" fill="#f2f2f2" />
    <path d="M168 128h64v34h-64z" fill="#f2f2f2" />
    <path d="M178 104v78" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
  </svg>
)

const STUDIOS = [
  {
    name: "Cinema Studio",
    line: "Pick the camera, lens, light and movement.",
    href: "/studios/cinema",
    control: "Lens",
    options: CINEMA_LENSES,
    picked: "anamorphic",
    art: cinemaArt,
  },
  {
    name: "Lipsync Studio",
    line: "Make a portrait say your line.",
    href: "/studios/lipsync",
    control: "Voice",
    options: LIPSYNC_VOICES,
    picked: LIPSYNC_VOICES[1].id,
    art: portraitArt,
  },
  {
    name: "Marketing Studio",
    line: "Turn product photos into a video ad.",
    href: "/studios/marketing",
    control: "Format",
    options: MARKETING_FORMATS,
    picked: "product-shot",
    art: productArt,
  },
]

/** A film strip: pinned and pulled sideways by the scroll, or swiped on a phone. */
export function Studios() {
  const wrap = useRef<HTMLElement>(null)
  const window_ = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLUListElement>(null)

  const pinned = () => matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches

  const draw = useCallback(() => {
    const track = row.current!
    if (!pinned()) {
      track.style.transform = ""
      return
    }
    const box = wrap.current!.getBoundingClientRect()
    const t = clamp(-box.top / (box.height - window.innerHeight))
    // Holds still for a moment at both ends.
    const travel = Math.max(0, track.scrollWidth - window_.current!.clientWidth)
    track.style.transform = `translateX(${-travel * clamp((t - 0.1) / 0.8)}px)`
  }, [])

  useScrollFrame(draw)

  /** A keyboard reaching a frame scrolls to where that frame is in view. */
  function show(index: number) {
    if (!pinned()) return
    const top = wrap.current!.getBoundingClientRect().top + window.scrollY
    const range = wrap.current!.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + range * (0.1 + 0.8 * (index / (STUDIOS.length - 1))) })
  }

  return (
    <section ref={wrap} aria-labelledby="studios-title" className="relative lg:motion-safe:h-[280svh]">
      <div className="flex flex-col justify-center gap-8 py-20 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh lg:motion-safe:overflow-clip lg:motion-safe:py-0">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 px-4 sm:px-6 lg:px-12">
          <h2 id="studios-title" className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
            Studios
          </h2>
          <p className="text-muted-foreground">Three workspaces, each built for one job.</p>
        </div>

        <div ref={window_} className="max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-4 max-lg:overflow-x-auto motion-reduce:overflow-x-auto">
          <ul ref={row} className="flex w-max gap-4 px-4 pb-2 sm:px-6 lg:gap-8 lg:px-12">
            {STUDIOS.map((studio, index) => (
              <li key={studio.href} className="w-[85vw] shrink-0 snap-start lg:w-[min(62vw,56rem,100svh)]">
                <Link href={studio.href} onFocus={() => show(index)} className="group flex flex-col overflow-clip rounded-2xl bg-media text-media-foreground">
                  {/* Sprocket holes make it a strip of film. */}
                  <span aria-hidden="true" className="h-5 bg-[repeating-linear-gradient(90deg,transparent_0_14px,var(--media-line)_14px_28px)] bg-size-[100%_8px] bg-center bg-no-repeat" />
                  <span className="relative block aspect-16/10 max-h-[46svh] w-full overflow-clip">{studio.art}</span>
                  <span className="flex flex-col gap-3 p-4 lg:p-6">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="text-xl/7 font-semibold group-hover:text-media-accent">{studio.name}</span>
                      <span className="text-sm text-media-muted">{studio.line}</span>
                    </span>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-xs text-media-muted">{studio.control}</span>
                      {studio.options.map((option) => (
                        <span
                          key={option.id}
                          className={cn(
                            "rounded-md border border-media-line px-2.5 py-1 text-xs",
                            option.id === studio.picked && "border-media-accent font-semibold text-media-accent"
                          )}
                        >
                          {option.name}
                        </span>
                      ))}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
