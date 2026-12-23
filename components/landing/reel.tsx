"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { PauseIcon, PlayIcon } from "lucide-react"

import { LensLines } from "@/components/landing/lens-lines"
import { LensStage } from "@/components/landing/lens-stage"
import { Link } from "@/components/landing/link"
import { FRAMES } from "@/components/landing/make"
import { Photo } from "@/components/landing/photo"
import { PromptLine } from "@/components/landing/use-prompt-cycle"
import { lerp, span, useScrollFrame } from "@/components/landing/use-scroll-frame"
import { Button, buttonVariants } from "@/components/ui/button"
import { HERO } from "@/lib/media"
import { cn } from "@/lib/utils"

/** A square as long as the stage's longer side, centred on it. */
const SQUARE = "absolute top-1/2 left-1/2 aspect-square w-[max(100%,100svh)] -translate-x-1/2 -translate-y-1/2"

/**
 * The photos in the lens, cross-fading with the prompt. The first loads with
 * the page; each later one just before it is shown.
 */
function HeroStack({ index }: { index: number }) {
  const [reach, setReach] = useState(0)
  if (reach > 0 && index + 1 > reach) setReach(index + 1)
  return HERO.map((example, at) =>
    at <= reach ? (
      <Photo
        key={example.id}
        id={`hero-${example.id}`}
        sizes="(min-width: 1024px) 960px, 100vw"
        loading="eager"
        fetchPriority={at === 0 ? "high" : "low"}
        onLoad={at === 0 ? () => setReach((now) => Math.max(now, 1)) : undefined}
        className={cn("transition-opacity duration-700", at !== index && "opacity-0")}
      />
    ) : null
  )
}

/** Where each frame ends up, for a stage of `width` by `height`. */
function layout(width: number, height: number) {
  const pad = 48
  const gap = 24
  const inner = Math.min(width, 1536) - pad * 2
  const left = (width - inner) / 2
  const video = inner * 0.52
  const image = inner * 0.2
  const voice = inner - video - image - gap * 2
  const tall = (image * 4) / 3
  const top = Math.max(150, (height - tall - 80) / 2 + 40)
  return [
    { x: left, y: top, w: video, h: (video * 9) / 16 },
    { x: left + video + gap, y: top, w: image, h: tall },
    { x: left + video + image + gap * 2, y: top + tall - voice * 0.56, w: voice, h: voice * 0.56 },
  ]
}

/**
 * The opening of the film, pinned while the page scrolls past it: the lens
 * opens, its scene grows to fill the screen, and on a wide screen that scene
 * shrinks and splits into the three things the app makes.
 */
export function Reel() {
  const wrap = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const lines = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const grow = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLParagraphElement>(null)
  const split = useRef<HTMLDivElement>(null)
  const show = useRef<HTMLDivElement>(null)
  const [grownYet, setGrownYet] = useState(false)
  const opening = useRef(0)
  const live = useRef(false)
  const [atTop, setAtTop] = useState(true)
  const [visible, setVisible] = useState(true)
  const [paused, setPaused] = useState(false)
  const [index, setIndex] = useState(0)

  const draw = useCallback(() => {
    const stage = pin.current!
    const wide = matchMedia("(min-width: 1024px)").matches
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const box = wrap.current!.getBoundingClientRect()
    const scrolled = still ? 0 : Math.max(0, -box.top)
    const range = box.height - stage.clientHeight
    const t = range > 0 ? Math.min(1, scrolled / range) : 0
    const width = stage.clientWidth
    const height = stage.clientHeight
    setAtTop(scrolled < 40)

    // On a narrow screen the words sit under the lens, so they leave first.
    copy.current!.style.opacity = wide || still ? "" : String(1 - span(scrolled, 20, height * 0.2))

    const open = wide ? span(t, 0, 0.16) : 0
    const grown = still ? 0 : wide ? span(t, 0.16, 0.36) : span(t, 0.08, 0.65)
    const parted = wide && !still ? span(t, 0.52, 0.76) : 0
    opening.current = open

    const own = stage.getBoundingClientRect()
    const at = lens.current!.getBoundingClientRect()
    const size = at.width
    const cx = at.left - own.left + size / 2
    const cy = at.top - own.top + size / 2
    // The live lens opens to the scene's edge; the still one is covered from its hole.
    const from = size * (live.current && wide ? 0.349 : 0.19)
    // The footage is a square that always reaches past its round window, so
    // the window never shows a straight edge while it grows.
    // As wide as SQUARE: the stage's longer side.
    const side = Math.max(width, height)
    const to = Math.hypot(width, height) / 2
    const radius = grown > 0 ? lerp(from, to, grown) : size * 0.35
    const x = lerp(cx, width / 2, grown)
    const y = lerp(cy, height / 2, grown)

    const layer = grow.current!
    layer.style.zIndex = grown > 0 ? "30" : "0"
    layer.style.clipPath = `circle(${radius}px at ${x}px ${y}px)`
    // The frames fade in over it as they part.
    layer.style.visibility = parted > 0.2 ? "hidden" : ""
    layer.style.contentVisibility = parted > 0.2 ? "hidden" : ""
    // Full screen, the lens photo gives way to the showcase one.
    if (grown > 0.02) setGrownYet(true)
    show.current!.style.opacity = String(span(grown, 0.45, 1))
    scene.current!.style.transform = `translate(${x - width / 2}px, ${y - height / 2}px) scale(${Math.max(radius, size * 0.35) / (side / 2)})`
    // Once the frames part, the lens and its lines have left the picture.
    lens.current!.style.visibility = parted > 0 ? "hidden" : ""
    lines.current!.style.opacity = String(1 - span(parted, 0, 0.2))

    line.current!.toggleAttribute("data-on-scene", grown > 0.9 && parted < 0.3)
    line.current!.style.opacity = String(wide ? 1 - span(parted, 0, 0.3) : scrolled < 40 ? 1 : span(t, 0.5, 0.65))

    const parts = split.current!
    const shown = span(parted, 0.7, 1)
    parts.style.setProperty("--parted", String(parted))
    parts.style.setProperty("--shown", String(shown))
    layout(width, height).forEach((end, i) => {
      const x = lerp((i * width) / 3, end.x, parted)
      const y = lerp(0, end.y, parted)
      const w = lerp(width / 3, end.w, parted)
      const h = lerp(height, end.h, parted)
      const frame = parts.querySelector<HTMLElement>(`[data-frame="${i}"]`)!
      frame.style.clipPath = `inset(${y}px ${width - x - w}px ${height - y - h}px ${x}px round ${16 * parted}px)`
      frame.style.opacity = String(span(parted, 0, 0.2))
      // The photo sits where it ends up, and is moved and grown from there to
      // cover its window, so scrolling only ever writes a transform.
      Object.assign(frame.querySelector<HTMLElement>("[data-photo]")!.style, {
        left: `${end.x}px`,
        top: `${end.y}px`,
        width: `${end.w}px`,
        height: `${end.h}px`,
        transform: `translate(${x + w / 2 - end.x - end.w / 2}px, ${y + h / 2 - end.y - end.h / 2}px) scale(${Math.max(w / end.w, h / end.h)})`,
      })
      // Laid out just before it shows, so its photo has arrived.
      frame.style.visibility = parted > 0 ? "visible" : "hidden"
      frame.style.contentVisibility = grown > 0.9 ? "" : "hidden"
      // The link covers the finished frame and its caption. It stays focusable
      // while unseen, and focusing it scrolls it into view.
      const link = parts.querySelector<HTMLElement>(`[data-link="${i}"]`)!
      Object.assign(link.style, { left: `${end.x}px`, top: `${end.y}px`, width: `${end.w}px`, pointerEvents: shown > 0 ? "auto" : "none" })
      link.firstElementChild!.setAttribute("style", `height:${end.h}px`)
    })
  }, [])

  useScrollFrame(draw, wrap)

  useEffect(() => {
    const sight = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    sight.observe(wrap.current!)
    return () => sight.disconnect()
  }, [])

  /** A keyboard reaching a frame scrolls to where the frames are on screen. */
  function showFrames() {
    const top = wrap.current!.getBoundingClientRect().top + window.scrollY
    const end = top + (wrap.current!.offsetHeight - window.innerHeight) * 0.85
    if (window.scrollY < end - 40) window.scrollTo({ top: end })
  }

  return (
    <section
      ref={wrap}
      aria-labelledby="hero-title"
      data-live
      data-paused={paused || !visible || undefined}
      className="relative motion-safe:h-[220svh] motion-safe:lg:h-[440svh]"
    >
      {/* First in reading order. It scrolls away while the lens stays. */}
      <div
        ref={copy}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-svh flex-col justify-center pt-18 pb-16 max-lg:justify-start max-lg:pb-0 max-lg:pt-[calc(4.5rem+min(16rem,32svh))] max-lg:text-center motion-reduce:relative motion-reduce:h-auto motion-reduce:min-h-[calc(100svh-6rem)] motion-reduce:max-lg:pb-8"
      >
        <div className="pointer-events-auto flex flex-col items-start gap-6 px-4 max-lg:items-center max-lg:gap-3 sm:px-6 lg:max-w-[min(42rem,50vw)] lg:px-12">
          <h1 id="hero-title" className="font-display text-[clamp(2.25rem,min(5vw,10svh),5rem)]/[1.15]">
            <span className="block">Picture it.</span> <span className="block">Then make it.</span>
          </h1>
          <p className="max-w-[44ch] text-base/7 text-muted-foreground sm:text-lg/8">
            A free, open-source studio for AI video, image and voice. Run it
            yourself and pay your AI provider for what gets generated.
          </p>
          <div className="flex w-full max-w-md flex-col gap-1.5">
            <PromptLine running={atTop && visible && !paused} caret={!paused} onIndex={setIndex} />
            <p className="text-left text-xs/4.5 text-muted-foreground">
              Stock photo, not AI output.
            </p>
            <p className="sr-only">
              Example prompts: {HERO.map((example) => example.prompt).join(", ")}.
            </p>
          </div>
          <Link href="/video" className={cn(buttonVariants(), "h-12 rounded-[10px] px-7 text-base font-semibold")}>
            Start creating
          </Link>
        </div>
      </div>

      <div ref={pin} className="sticky top-0 h-svh overflow-hidden [content-visibility:auto] motion-reduce:absolute motion-reduce:inset-0 motion-reduce:h-full">
        {/* Full width, and quieter on the side the text is on. Opaque, so the
            page's straight lines only show once these bent ones have faded. */}
        <div ref={lines} className="absolute inset-0 bg-background">
          <LensLines
            anchor={lens}
            radius={0.49}
            paused={paused}
            drift
            className="size-full lg:mask-[linear-gradient(90deg,rgb(0_0_0/0.3),rgb(0_0_0/0.3)_35%,#000_60%)] max-lg:mask-b-from-45% max-lg:mask-b-to-black/55"
          />
        </div>

        <div
          ref={lens}
          className="absolute z-10 aspect-square max-lg:top-18 max-lg:left-1/2 max-lg:w-[min(16rem,32svh)] max-lg:-translate-x-1/2 lg:top-[calc(50%+1rem)] lg:left-[min(max(38rem,calc(60%-var(--lens)/2)),calc(100%-var(--lens)-1rem))] lg:w-(--lens) lg:-translate-y-1/2 lg:[--lens:min(56rem,54vw,calc(100svh-4.5rem))]"
        >
          <LensStage follow={!paused} open={opening} onLive={() => {
            live.current = true
            draw()
          }} />
        </div>

        {/* Behind the lens until it has opened, then over it. */}
        <div ref={grow} className="pointer-events-none absolute inset-0 overflow-hidden [clip-path:circle(0)]">
          <div ref={scene} className={SQUARE}>
            <HeroStack index={index} />
          </div>
          <div ref={show} className="absolute inset-0 opacity-0">
            {grownYet && <Photo key={index} id={`show-${HERO[index].id}`} sizes="100vw" />}
          </div>
        </div>

        <div ref={split} className="pointer-events-none absolute inset-0 z-30 hidden lg:motion-safe:block">
          <h2 className="absolute top-14 left-[max(3rem,calc((100%-96rem)/2+3rem))] z-10 font-display text-5xl/[1.2] opacity-(--shown)">
            What you can make
          </h2>
          <p className="absolute top-30 left-[max(3rem,calc((100%-96rem)/2+3rem))] z-10 text-xs/5 text-muted-foreground opacity-(--shown)">
            Stock photo, not AI output.
          </p>
          {FRAMES.map((frame, i) => (
            <div key={frame.href} data-frame={i} aria-hidden="true" style={{ contentVisibility: "hidden" }} className="invisible absolute inset-0 overflow-hidden">
              <div data-photo className="absolute">
                <Photo id={frame.photo} sizes="(min-width: 1024px) 60vw, 1px" />
              </div>
            </div>
          ))}
          {FRAMES.map((frame, i) => (
            <Link key={frame.href} data-link={i} href={frame.href} onFocus={showFrames} className="group absolute block rounded-2xl opacity-(--shown)">
              <span aria-hidden="true" className="block" />
              <span className="mt-4 block text-xl/7 font-semibold group-hover:text-primary">{frame.title}</span>
              <span className="block text-sm/6 text-muted-foreground">{frame.line}</span>
            </Link>
          ))}
        </div>

        <p
          ref={line}
          className="absolute bottom-6 left-4 z-40 max-w-[calc(100%-5rem)] font-display text-2xl/8 motion-reduce:hidden rounded-lg data-on-scene:bg-black/65 data-on-scene:px-3 data-on-scene:py-1 data-on-scene:text-media-foreground sm:left-6 lg:bottom-8 lg:left-12 lg:text-3xl/10 max-lg:[@media(max-height:50rem)]:hidden"
        >
          Write the shot. Watch it fill the frame.
          <span className="hidden font-sans text-xs/5 in-data-on-scene:block">Stock photo, not AI output.</span>
        </p>

        <Button
          variant="outline"
          size="icon-lg"
          aria-label={paused ? "Play the animation" : "Pause the animation"}
          onClick={() => setPaused(!paused)}
          className="absolute right-4 bottom-6 z-40 rounded-full motion-reduce:hidden"
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </Button>
      </div>

    </section>
  )
}
