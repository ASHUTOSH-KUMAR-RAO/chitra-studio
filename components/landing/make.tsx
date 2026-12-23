import { SceneArt } from "@/components/art/scenes"
import { Link } from "@/components/landing/link"
import { cn } from "@/lib/utils"

export const FRAMES = [
  { title: "Video", line: "From a prompt, or from a start image.", href: "/video", shape: "aspect-video w-full" },
  { title: "Image", line: "New stills, or edits with references.", href: "/image", shape: "aspect-3/4 w-2/3 self-end" },
  { title: "Voice", line: "A voiceover from your script.", href: "/audio", shape: "aspect-3/1 w-5/6" },
] as const

export function Waveform({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 80" preserveAspectRatio="none" aria-hidden="true" className={cn("h-1/2 w-full text-media-accent", className)}>
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 40 }, (_, i) => {
          const h = 4 + Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.23 + 1)) * 34
          return <path key={i} d={`M${i * 8 + 4} ${40 - h}v${h * 2}`} />
        })}
      </g>
    </svg>
  )
}

/**
 * The three frames without the split: stacked on a phone, side by side across
 * the page on a wide screen with reduced motion.
 */
export function Make() {
  return (
    <section aria-labelledby="make-title" className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-12 sm:px-6 lg:grid lg:max-w-none lg:grid-cols-[52fr_20fr_28fr] lg:items-end lg:gap-6 lg:px-12 lg:motion-safe:hidden">
      <h2 id="make-title" data-reveal className="font-display text-4xl/[1.2] lg:col-span-3 lg:text-5xl/[1.2]">
        What you can make
      </h2>
      {FRAMES.map((frame, index) => (
        <Link
          key={frame.href}
          href={frame.href}
          data-reveal
          style={{ "--late": index * 8 } as React.CSSProperties}
          className={cn("group flex flex-col gap-1 rounded-2xl lg:w-full lg:self-end", frame.shape.match(/w-\S+|self-\S+/g))}
        >
          <span className={cn("mb-2 flex items-center justify-center overflow-hidden rounded-2xl bg-media [content-visibility:auto]", frame.shape.match(/aspect-\S+/g))}>
            {frame.title === "Voice" ? <Waveform className="px-6" /> : <SceneArt index={index} className="size-full" />}
          </span>
          <span className="text-xl/7 font-semibold group-hover:text-primary">{frame.title}</span>
          <span className="text-sm/6 text-muted-foreground">{frame.line}</span>
        </Link>
      ))}
    </section>
  )
}

/** The showcase without motion: the scene, whole, and its one line. */
export function ShowcaseStill() {
  return (
    <section aria-label="Showcase" className="hidden flex-col gap-4 px-4 pt-8 motion-reduce:flex sm:px-6 lg:px-12">
      <SceneArt index={0} className="aspect-video max-h-[80svh] w-full rounded-2xl" />
      <p data-reveal className="font-display text-2xl/8">Write the shot. Watch it fill the frame.</p>
    </section>
  )
}
