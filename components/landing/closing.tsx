"use client"

import { useCallback, useRef } from "react"

import { Link } from "@/components/landing/link"
import { clamp, ease, lerp, useScrollFrame } from "@/components/landing/use-scroll-frame"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const BLADES = 7
const point = (radius: number, angle: number) =>
  `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`

/** One flat blade of the iris, drawn around an opening of the given radius. */
function blade(index: number, opening: number) {
  const a = (index / BLADES) * Math.PI * 2
  const b = ((index + 1) / BLADES) * Math.PI * 2
  return `M${point(opening, a)}L${point(opening, b)}L${point(92, b + 0.95)}A92 92 0 0 0 ${point(92, a + 0.95)}Z`
}

const OPEN = 91
const CLOSED = 68

/** The lens returns, flat this time, and closes slowly around the last words. */
export function Closing() {
  const section = useRef<HTMLElement>(null)
  const iris = useRef<SVGGElement>(null)

  const draw = useCallback(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const box = section.current!.getBoundingClientRect()
    const at = still ? 1 : ease(clamp((window.innerHeight - box.top) / box.height))
    const opening = lerp(OPEN, CLOSED, at)
    iris.current!.childNodes.forEach((path, i) => (path as SVGPathElement).setAttribute("d", blade(i, opening)))
    iris.current!.setAttribute("transform", `rotate(${lerp(-40, 0, at)})`)
  }, [])

  useScrollFrame(draw, section)

  return (
    <section ref={section} aria-labelledby="closing-title" className="flex items-center justify-center px-4 py-8">
      <div className="relative flex aspect-square w-[min(100%,38rem,76svh)] items-center justify-center">
        <svg viewBox="-100 -100 200 200" aria-hidden="true" className="absolute inset-0 size-full">
          <g ref={iris} fill="#2a2a2a" stroke="#5a5a5a" strokeWidth="0.35">
            {Array.from({ length: BLADES }, (_, i) => (
              <path key={i} d={blade(i, CLOSED)} />
            ))}
          </g>
          <circle r="94" fill="none" stroke="#1b1b1b" strokeWidth="4" />
          <circle r="97.5" fill="none" stroke="#f09a66" strokeWidth="0.7" />
        </svg>
        <div className="relative flex w-[54%] flex-col items-center gap-4 text-center">
          <h2 id="closing-title" className="font-display text-2xl/8 text-balance sm:text-4xl/[1.25] lg:text-5xl/[1.2]">
            Make the first shot.
          </h2>
          <Link href="/video" className={cn(buttonVariants(), "h-11 rounded-[10px] px-5 text-sm font-semibold sm:h-12 sm:px-7 sm:text-base")}>
            Start creating
          </Link>
        </div>
      </div>
    </section>
  )
}
