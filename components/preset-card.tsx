import Image from "next/image"
import Link from "next/link"

import { PresetArt } from "@/components/art/preset-art"
import type { Preset } from "@/lib/presets"
import { cn } from "@/lib/utils"

type PresetCardProps = {
  /** A preset, drawn from its slug, or anything else with an image and a name over it. */
  preset: Pick<Preset, "slug" | "name"> | { name: string; image: string }
  /** A line under the name. */
  description?: string
  selected?: boolean
  /** Renders the card as a link instead of a button. */
  href?: string
  onSelect?: () => void
  className?: string
}

export function PresetCard({
  preset,
  description,
  selected = false,
  href,
  onSelect,
  className,
}: PresetCardProps) {
  const classes = cn(
    "relative flex items-end overflow-clip rounded-[12px] border-2 border-transparent p-3 text-left outline-none transition-[filter] hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring/50",
    selected && "border-primary",
    className
  )
  const content = (
    <>
      {"image" in preset ? (
        <Image
          src={preset.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 17vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover"
        />
      ) : (
        <PresetArt slug={preset.slug} className="absolute inset-0 size-full" />
      )}
      {/* Darkens the bottom of the artwork so the name stays readable. */}
      <span className="absolute inset-x-0 bottom-0 h-[42%] bg-linear-to-b from-transparent to-black/85" />
      <span className="relative flex flex-col gap-0.5 text-media-foreground">
        <span
          className={cn(
            "font-heading text-[15px]/5 font-semibold",
            selected && "text-media-accent"
          )}
        >
          {preset.name}
        </span>
        {description && (
          <span className="text-[13px]/4 text-media-muted">{description}</span>
        )}
      </span>
    </>
  )

  if (href) {
    return (
      <Link href={href} onClick={onSelect} className={classes}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={classes}
    >
      {content}
    </button>
  )
}
