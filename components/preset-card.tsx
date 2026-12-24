import Link from "next/link"

import { Photo } from "@/components/landing/photo"
import { PresetPhoto } from "@/components/preset-photo"
import type { PhotoId } from "@/lib/media"
import type { Preset } from "@/lib/presets"
import { cn } from "@/lib/utils"

type PresetCardProps = {
  /** A camera move, shown with its own photo, or anything else with a photo and a name over it. */
  preset: Pick<Preset, "slug" | "name"> | { name: string; photo: PhotoId }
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
  const move = "slug" in preset ? preset.slug : undefined
  const sizes = "(min-width: 1280px) 17vw, (min-width: 768px) 33vw, 50vw"
  const classes = cn(
    "relative flex items-end overflow-clip rounded-[12px] border-2 border-transparent text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    move ? "move" : "hover:border-primary/60",
    selected && "border-primary",
    className
  )
  const content = (
    <>
      {"photo" in preset ? <Photo id={preset.photo} sizes={sizes} /> : <PresetPhoto slug={preset.slug} sizes={sizes} />}
      <span className="photo-scrim absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-3 pt-10 text-media-foreground">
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
      <Link href={href} onClick={onSelect} className={classes} data-move={move} data-hint>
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
      data-move={move}
      data-hint
    >
      {content}
    </button>
  )
}
