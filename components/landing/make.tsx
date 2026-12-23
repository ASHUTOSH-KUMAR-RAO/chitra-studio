import { Link } from "@/components/landing/link"
import { Photo, StockNote } from "@/components/landing/photo"
import { HERO } from "@/lib/media"
import { cn } from "@/lib/utils"

export const FRAMES = [
  { title: "Video", photo: "make-video" as const, line: "From a prompt, or from a start image.", href: "/video", shape: "aspect-video w-full" },
  { title: "Image", photo: "make-image" as const, line: "New stills, or edits with references.", href: "/image", shape: "aspect-3/4 w-2/3 self-end" },
  { title: "Voice", photo: "make-voice" as const, line: "A voiceover from your script.", href: "/audio", shape: "aspect-3/1 w-5/6" },
] as const

/**
 * The three frames without the split: stacked on a phone, side by side across
 * the page on a wide screen with reduced motion.
 */
export function Make() {
  return (
    <section aria-labelledby="make-title" className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-12 sm:px-6 lg:grid lg:max-w-none lg:grid-cols-[52fr_20fr_28fr] lg:items-end lg:gap-6 lg:px-12 lg:motion-safe:hidden">
      <div data-reveal className="flex flex-col gap-2 lg:col-span-3">
        <h2 id="make-title" className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
          What you can make
        </h2>
        <StockNote />
      </div>
      {FRAMES.map((frame, index) => (
        <Link
          key={frame.href}
          href={frame.href}
          data-reveal
          style={{ "--late": index * 8 } as React.CSSProperties}
          className={cn("group flex flex-col gap-1 rounded-2xl lg:w-full lg:self-end", frame.shape.match(/w-\S+|self-\S+/g))}
        >
          <span className={cn("relative mb-2 block overflow-hidden rounded-2xl bg-media", frame.shape.match(/aspect-\S+/g))}>
            <Photo id={frame.photo} sizes="(min-width: 1024px) 50vw, 100vw" />
          </span>
          <span className="text-xl/7 font-semibold group-hover:text-primary">{frame.title}</span>
          <span className="text-sm/6 text-muted-foreground">{frame.line}</span>
        </Link>
      ))}
    </section>
  )
}

/** The showcase without motion: the three scenes, whole, and their one line. */
export function ShowcaseStill() {
  return (
    <section aria-label="Showcase" className="hidden flex-col gap-4 px-4 pt-8 motion-reduce:flex sm:px-6 lg:px-12">
      <div className="grid gap-4 md:grid-cols-3">
        {HERO.map((example) => (
          <span key={example.id} className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-media">
            <Photo id={`show-${example.id}`} sizes="(min-width: 768px) 33vw, 100vw" />
          </span>
        ))}
      </div>
      <p data-reveal className="font-display text-2xl/8">Write the shot. Watch it fill the frame.</p>
      <StockNote />
    </section>
  )
}
