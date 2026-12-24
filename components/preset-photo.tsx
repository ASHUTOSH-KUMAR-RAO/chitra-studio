import Image from "next/image"

import { Photo } from "@/components/landing/photo"
import type { PresetSlug } from "@/lib/presets"
import { cn } from "@/lib/utils"

/**
 * A camera move's photo, filling a positioned parent. Inside a `.move` element
 * with `data-move` it moves the way the camera would (app/globals.css).
 */
export function PresetPhoto({ slug, sizes, loading }: { slug: PresetSlug; sizes: string; loading?: "eager" }) {
  if (slug !== "dolly-zoom") return <Photo id={`move-${slug}`} sizes={sizes} loading={loading} className="move-photo" />

  return (["background", "subject"] as const).map((layer) => (
    <Image
      key={layer}
      src={`/media/move-dolly-zoom-${layer}.webp`}
      alt=""
      fill
      sizes={sizes}
      loading={loading}
      className={cn("object-cover", layer === "background" && "move-far")}
      // Keeps the balloon, at the right of the frame, inside tall crops.
      style={{ objectPosition: "90% 50%" }}
    />
  ))
}
