"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

const SPACING = 16
const MAGNIFY = 0.4

type LensLinesProps = {
  /** Lens radius: a share of the anchor's width, or of the shorter side. */
  radius?: number
  /** The element the lens sits on. Without one it sits in the middle. */
  anchor?: React.RefObject<HTMLElement | null>
  /** The bend flattens into straight lines as the end of the page arrives. */
  straighten?: boolean
  /** The lines keep moving gently while they are on screen. */
  drift?: boolean
  /** One frame: no cursor or scroll response. */
  still?: boolean
  paused?: boolean
  className?: string
}

/**
 * Thin horizontal lines that bend around an invisible round lens. On a mouse the
 * lens drifts toward the cursor, on touch it moves with the scroll, and it only
 * draws while it is moving. Colours come from `--lens-line` and `--lens-accent`.
 */
export function LensLines({ radius = 0.4, anchor, straighten = false, drift = false, still = false, paused = false, className }: LensLinesProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const fine = matchMedia("(pointer: fine)").matches
    let frame = 0
    let visible = true
    let width = 0
    let height = 0
    /** Offset of the lens from the centre, now and where it is heading. */
    const at = { x: 0, y: 0 }
    /** Where the lens rests and its size, measured when the canvas resizes. */
    let base = { x: 0, y: 0 }
    let size = 0
    let scrolled = -Infinity
    const to = { x: 0, y: 0 }
    const drifting = drift && !reduced && !paused && !still
    /** Seconds of drift so far; it stays where it was while paused. */
    let time = 0
    let last = 0

    function draw() {
      const style = getComputedStyle(canvas!)
      const cx = base.x + at.x + (drifting ? Math.sin(time * 0.7) * 7 : 0)
      const cy = base.y + at.y + (drifting ? Math.sin(time * 1.1) * 9 : 0)
      const r = size * radius
      let magnify = MAGNIFY + (drifting ? Math.sin(time * 0.9) * 0.09 : 0)
      if (straighten) {
        const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight
        magnify = reduced ? 0 : MAGNIFY * Math.min(1, left / 500)
      }
      const lines = new Path2D()
      // The footer's lines keep step with the page texture around them.
      const top = straighten ? canvas!.getBoundingClientRect().top : 0
      const first = (((SPACING / 2 - top) % SPACING) + SPACING) % SPACING
      for (let y = first; y < height; y += SPACING) {
        // Only the stretch across the lens bends; the rest is one straight run.
        const from = Math.abs(y - cy) < r ? Math.max(0, cx - r) : width
        const until = Math.min(width, cx + r + 6)
        lines.moveTo(0, y)
        for (let x = from; x < until; x += 6) {
          const d = ((x - cx) ** 2 + (y - cy) ** 2) / r ** 2
          lines.lineTo(x, d < 1 ? cy + (y - cy) * (1 + magnify * (1 - d) ** 2) : y)
        }
        lines.lineTo(width, y)
      }

      context!.clearRect(0, 0, width, height)
      context!.lineWidth = 1
      // Outside the lens in the border colour, inside it in the accent, which
      // goes with the bend: straight lines are all one colour.
      const bent = magnify > 0.02
      for (const inside of [false, true]) {
        const clip = new Path2D()
        clip.arc(cx, cy, r, 0, Math.PI * 2)
        if (!inside) clip.rect(0, 0, width, height)
        context!.save()
        context!.clip(clip, "evenodd")
        context!.strokeStyle = style.getPropertyValue(inside && bent ? "--lens-accent" : "--lens-line")
        context!.globalAlpha = inside && bent ? 0.5 : 0.35
        context!.stroke(lines)
        context!.restore()
      }
    }

    function step(now: number) {
      frame = 0
      const moving = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.4
      // Drift alone needs only 30 frames a second, and none once faded out or
      // while the page scrolls, when a few pixels of drift cannot be seen.
      const faded = canvas!.parentElement?.style.opacity === "0"
      if (moving || (!faded && now - last > 32 && !(drifting && now - scrolled < 150))) {
        time += Math.min(0.1, (now - last) / 1000)
        last = now
        at.x += (to.x - at.x) * 0.06
        at.y += (to.y - at.y) * 0.06
        draw()
      }
      if (moving || drifting) wake()
    }

    function wake() {
      if (!frame && visible) frame = requestAnimationFrame(step)
    }

    const limit = (value: number) => Math.max(-28, Math.min(28, value))

    function onPointer(event: PointerEvent) {
      const box = canvas!.getBoundingClientRect()
      to.x = limit((event.clientX - box.left - box.width / 2) * 0.08)
      to.y = limit((event.clientY - box.top - box.height / 2) * 0.08)
      wake()
    }

    function onScroll() {
      to.y = Math.min(window.scrollY * 0.2, height * 0.2)
      wake()
    }

    const onPageScroll = () => {
      scrolled = performance.now()
    }

    function resize() {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5)
      width = canvas!.clientWidth
      height = canvas!.clientHeight
      canvas!.width = width * scale
      canvas!.height = height * scale
      context!.setTransform(scale, 0, 0, scale, 0, 0)
      base = { x: width / 2, y: height / 2 }
      size = Math.min(width, height)
      if (anchor?.current) {
        const box = anchor.current.getBoundingClientRect()
        const own = canvas!.getBoundingClientRect()
        base = { x: box.left - own.left + box.width / 2, y: box.top - own.top + box.height / 2 }
        size = box.width
      }
      draw()
    }

    const resized = new ResizeObserver(resize)
    resized.observe(canvas)
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    sight.observe(canvas)
    // A theme change swaps the colours. Lines off screen redraw when they come back.
    const theme = new MutationObserver(wake)
    theme.observe(document.documentElement, { attributeFilter: ["class"] })

    if (drifting) window.addEventListener("scroll", onPageScroll, { passive: true })
    // The footer's lines follow the scroll itself, not the pointer.
    if (straighten && !reduced) window.addEventListener("scroll", wake, { passive: true })
    else if (!still && !reduced && !paused) {
      if (fine) window.addEventListener("pointermove", onPointer, { passive: true })
      else window.addEventListener("scroll", onScroll, { passive: true })
    }

    return () => {
      cancelAnimationFrame(frame)
      resized.disconnect()
      sight.disconnect()
      theme.disconnect()
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("scroll", onPageScroll)
      window.removeEventListener("scroll", wake)
    }
  }, [radius, anchor, straighten, drift, still, paused])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none [--lens-accent:var(--primary)] [--lens-line:var(--border)]",
        className
      )}
    />
  )
}
