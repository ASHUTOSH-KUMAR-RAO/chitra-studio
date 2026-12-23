"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"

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
 * The lens itself, open in the middle. A still paints first; where the device
 * can carry it, the live 3D lens loads afterwards and takes its place.
 */
export function LensStage({
  follow,
  open,
  onLive,
}: {
  follow: boolean
  /** 0 as it rests, 1 wide open. Read on every frame it draws. */
  open: React.RefObject<number>
  /** The live lens has taken over from the still. */
  onLive: () => void
}) {
  const [load, setLoad] = useState(false)
  const [ready, setReady] = useState(false)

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

  return (
    <>
      <Image
        src="/art/lens.webp"
        alt="A camera lens, half open"
        width={1456}
        height={1456}
        sizes="(min-width: 1024px) 728px, 90vw"
        loading="eager"
        fetchPriority="high"
        className={cn("relative size-full transition-opacity duration-500", ready && "opacity-0")}
      />
      {load && (
        <div className={cn("absolute inset-0 opacity-0 transition-opacity duration-500", ready && "opacity-100")}>
          <LensScene
            follow={follow}
            open={open}
            onReady={() => {
              setReady(true)
              onLive()
            }}
          />
        </div>
      )}
    </>
  )
}
