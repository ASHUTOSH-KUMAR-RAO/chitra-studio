"use client"

import { useCallback, useRef } from "react"
import { Portrait } from "@/components/art/portrait"
import { SceneArt } from "@/components/art/scenes"
import { Link } from "@/components/landing/link"
import { clamp, useScrollFrame } from "@/components/landing/use-scroll-frame"
import { CINEMA_MODEL, LIPSYNC_MODELS, MARKETING_DURATIONS } from "@/lib/catalog"
import {
  CINEMA_APERTURES,
  CINEMA_CAMERAS,
  CINEMA_FOCALS,
  CINEMA_GENRES,
  CINEMA_LENSES,
  CINEMA_LIGHTING,
  CINEMA_MOVEMENTS,
  LIPSYNC_DELIVERIES,
  LIPSYNC_VOICES,
  MARKETING_ASPECT_RATIOS,
  MARKETING_FORMATS,
  MARKETING_MAX_PRODUCTS,
} from "@/lib/studios"

// The lighthouse through a wide cinema frame.
const cinemaArt = (
  <>
    <SceneArt index={0} className="size-full" />
    <div className="absolute inset-x-0 top-0 h-[11%] bg-black" />
    <div className="absolute inset-x-0 bottom-0 h-[11%] bg-black" />
    <div className="absolute inset-x-0 top-[38%] h-px bg-[#9fd4ff] opacity-60 shadow-[0_0_18px_6px_#4aa8ff]" />
  </>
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

const names = (choices: readonly { name: string }[], shown = 3) =>
  choices
    .filter((choice) => !/^(auto|general)$/i.test(choice.name))
    .slice(0, shown)
    .map((choice) => choice.name)
    .join(", ") + (choices.length > shown ? " and more" : "")

const seconds = (durations: readonly number[]) => `${durations[0]} to ${durations.at(-1)} seconds`

// What each studio's form lets you set, read from the same lists as the form.
const STUDIOS: { name: string; line: string; href: string; art: React.ReactNode; controls: [string, string][] }[] = [
  {
    name: "Cinema Studio",
    line: "Direct the shot like a film set.",
    href: "/studios/cinema",
    art: cinemaArt,
    controls: [
      ["Genre", names(CINEMA_GENRES)],
      ["Camera", names(CINEMA_CAMERAS, 2)],
      ["Lens", names(CINEMA_LENSES, 2)],
      ["Focal length", `${CINEMA_FOCALS[1].name} to ${CINEMA_FOCALS.at(-1)!.name}`],
      ["Aperture", names(CINEMA_APERTURES, 2)],
      ["Movement", names(CINEMA_MOVEMENTS, 2)],
      ["Lighting", names(CINEMA_LIGHTING, 2)],
      ["Clip", `${seconds(CINEMA_MODEL.durations)}, sound, start image`],
    ],
  },
  {
    name: "Lipsync Studio",
    line: "Make a portrait say your line.",
    href: "/studios/lipsync",
    art: <Portrait className="size-full" />,
    controls: [
      ["Portrait", "Your own picture of a face"],
      ["Script", "The words it says"],
      ["Voice", names(LIPSYNC_VOICES)],
      ["Delivery", names(LIPSYNC_DELIVERIES)],
      ["Model", LIPSYNC_MODELS.map((model) => model.name).join(", ")],
      ["Clip", "Length, shape and resolution"],
    ],
  },
  {
    name: "Marketing Studio",
    line: "Turn product photos into a video ad.",
    href: "/studios/marketing",
    art: productArt,
    controls: [
      ["Photos", `Up to ${MARKETING_MAX_PRODUCTS} of your product`],
      ["Format", names(MARKETING_FORMATS, 4)],
      ["Brief", "What the ad should say or show"],
      ["Shape", MARKETING_ASPECT_RATIOS.join(", ")],
      ["Clip", seconds(MARKETING_DURATIONS)],
      ["Resolution", CINEMA_MODEL.resolutions.join(", ")],
    ],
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
      <div className="flex flex-col justify-center gap-6 py-12 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh lg:motion-safe:overflow-clip lg:motion-safe:py-0">
        <div data-reveal="left" className="flex flex-wrap items-baseline gap-x-6 gap-y-2 px-4 sm:px-6 lg:px-12">
          <h2 id="studios-title" className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
            Studios
          </h2>
          <p className="text-muted-foreground">Three workspaces, each built for one job.</p>
        </div>

        {/* A swipe row on a phone, a film strip with motion, three columns without. */}
        <div ref={window_} className="[scrollbar-width:none] max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-4 max-lg:overflow-x-auto">
          <ul ref={row} className="flex w-max gap-4 px-4 pb-1 sm:px-6 lg:gap-8 lg:px-12 lg:motion-reduce:mx-auto lg:motion-reduce:grid lg:motion-reduce:w-full lg:motion-reduce:max-w-page lg:motion-reduce:grid-cols-3 lg:motion-reduce:gap-6">
            {STUDIOS.map((studio, index) => (
              <li key={studio.href} className="w-[85vw] shrink-0 snap-start lg:motion-safe:w-[min(62vw,56rem,112svh)] lg:motion-reduce:w-auto">
                <Link href={studio.href} onFocus={() => show(index)} className="group flex h-full flex-col overflow-clip rounded-2xl bg-media text-media-foreground">
                  {/* Sprocket holes make it a strip of film. */}
                  <span aria-hidden="true" className="h-5 shrink-0 bg-[repeating-linear-gradient(90deg,transparent_0_14px,var(--media-line)_14px_28px)] bg-size-[100%_8px] bg-center bg-no-repeat" />
                  <span className="relative block aspect-16/10 max-h-[42svh] w-full shrink-0 overflow-hidden [content-visibility:auto]">{studio.art}</span>
                  <span className="flex flex-col gap-3 p-4 lg:p-5">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="text-xl/7 font-semibold group-hover:text-media-accent">{studio.name}</span>
                      <span className="text-sm text-media-muted">{studio.line}</span>
                    </span>
                    <span className="grid gap-x-5 gap-y-1 text-xs/5 lg:motion-safe:grid-cols-2">
                      {studio.controls.map(([control, options]) => (
                        <span key={control} className="grid grid-cols-[5.5rem_1fr] gap-2 border-t border-media-line pt-1">
                          <span className="font-semibold text-media-accent">{control}</span>
                          <span className="text-media-muted">{options}</span>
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
