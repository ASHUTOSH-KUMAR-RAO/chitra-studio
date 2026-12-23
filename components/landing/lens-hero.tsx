"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import { PauseIcon, PlayIcon } from "lucide-react"

import { LensLines } from "@/components/landing/lens-lines"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const LensScene = dynamic(() => import("@/components/landing/lens-scene"), { ssr: false })

/** Phones, weak devices, data saver and reduced motion keep the still image. */
function canRender3d() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  return (
    matchMedia("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches &&
    (device.deviceMemory ?? 8) >= 4 &&
    device.hardwareConcurrency >= 4 &&
    !device.connection?.saveData &&
    document.createElement("canvas").getContext("webgl2") !== null
  )
}

/**
 * The lens and the lines around it. A still of the lens paints first; where the
 * device can carry it, the live 3D lens loads afterwards and takes its place.
 */
export function LensHero({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const [load, setLoad] = useState(false)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!canRender3d()) return
    // After the page has loaded, so 3D never competes with the first paint.
    let timer = 0
    const start = () => (timer = window.setTimeout(() => setLoad(true), 200))
    if (document.readyState === "complete") start()
    else window.addEventListener("load", start, { once: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("load", start)
    }
  }, [])

  useEffect(() => {
    const sight = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    sight.observe(stage.current!)
    return () => sight.disconnect()
  }, [])

  return (
    <div ref={stage} className={cn("relative aspect-square", className)}>
      <LensLines radius={0.42} paused={paused} className="absolute -inset-[15%] size-[130%]" />
      <Image
        src="/art/lens.webp"
        alt="A camera lens, half closed, with a dusk landscape inside"
        width={1120}
        height={1120}
        sizes="(min-width: 1024px) 560px, 90vw"
        loading="eager"
        fetchPriority="high"
        className={cn("absolute inset-0 size-full transition-opacity duration-500", ready && "opacity-0")}
      />
      {load && (
        <div className={cn("absolute inset-0 opacity-0 transition-opacity duration-500", ready && "opacity-100")}>
          <LensScene running={!paused} visible={visible} onReady={() => setReady(true)} />
        </div>
      )}
      {/* Only the live lens moves by itself, so only it needs a pause. */}
      {ready && (
        <Button
          variant="outline"
          size="icon-lg"
          aria-label={paused ? "Play the animation" : "Pause the animation"}
          onClick={() => setPaused(!paused)}
          className="absolute right-0 bottom-0 rounded-full"
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </Button>
      )}
    </div>
  )
}
