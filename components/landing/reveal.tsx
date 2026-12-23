"use client"

import { useEffect } from "react"

/**
 * Fades each `[data-reveal]` block in, once, the first time it is scrolled to.
 * Blocks already on screen are left alone, and without script all are simply
 * there. `--late` staggers neighbours.
 */
export function Reveal() {
  useEffect(() => {
    const sight = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const block = target as HTMLElement | SVGElement
          if (!isIntersecting) {
            block.style.opacity = "0"
            continue
          }
          sight.unobserve(block)
          if (block.style.opacity !== "0") continue
          block.style.opacity = ""
          block.animate([{ opacity: 0 }, {}], {
            duration: 400,
            delay: Number(block.style.getPropertyValue("--late")) * 10,
            easing: "ease-out",
            fill: "backwards",
          })
        }
      },
      { threshold: 0.1 }
    )
    document.querySelectorAll("[data-reveal]").forEach((block) => sight.observe(block))
    return () => sight.disconnect()
  }, [])

  return null
}
