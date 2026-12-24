import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import { ModeArt, PresetArt } from "@/components/art/preset-art"
import { SceneArt } from "@/components/art/scenes"
import { VoiceArt } from "@/components/art/voice-art"
import { NewBadge } from "@/components/new-badge"
import { PromptRail } from "@/components/prompt-rail"
import { FormatRail, GenreRail } from "@/components/studio-rails"
import { TrendingPresets } from "@/components/trending-presets"
import { buttonVariants } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatImage, genreImage } from "@/lib/studios"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Explore" }

const art = "absolute inset-0 size-full"

function still(src: string) {
  return <Image src={src} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
}

const tools: { title: string; description: string; href: string; art: React.ReactNode; isNew?: boolean }[] = [
  { title: "Create video", description: "A prompt or an image becomes a video", href: "/video", art: <SceneArt index={0} className={art} /> },
  { title: "Edit video", description: "Transfer motion or swap an element", href: "/video/edit", art: <ModeArt mode="motion" className={art} /> },
  { title: "Image", description: "Generate and edit stills", href: "/image", art: <SceneArt index={2} className={art} /> },
  { title: "Audio", description: "Turn a script into a voiceover", href: "/audio", art: <VoiceArt className={art} /> },
  { title: "Cinema Studio", description: "Direct the shot like a film set", href: "/studios/cinema", art: still(genreImage("noir")), isNew: true },
  { title: "Lipsync Studio", description: "Make any portrait talk", href: "/studios/lipsync", art: still(genreImage("drama")) },
  { title: "Marketing Studio", description: "Product photo to video ad", href: "/studios/marketing", art: still(formatImage("hyper-motion")) },
  { title: "Camera presets", description: "Pick the move before you shoot", href: "/video/presets", art: <PresetArt slug="360-orbit" className={art} /> },
]

function Rail({
  title,
  hint,
  href,
  link,
  children,
}: {
  title: string
  hint: string
  href: string
  link: string
  children: React.ReactNode
}) {
  return (
    <section className="flex shrink-0 flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h2 className="text-lg/6 font-semibold">{title}</h2>
          <p className="truncate text-[13px]/4 text-muted-foreground max-sm:hidden">{hint}</p>
        </div>
        <Link href={href} className={cn(buttonVariants({ variant: "link", size: "sm" }), "shrink-0 px-0 text-[13px] text-soft")}>
          {link}
          <ChevronRightIcon data-icon="inline-end" />
        </Link>
      </div>
      {children}
    </section>
  )
}

export default function ExplorePage() {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="mx-auto flex w-full max-w-page flex-col gap-9 px-4 pt-2 pb-8">
        <section aria-labelledby="tools-title" className="flex shrink-0 flex-col gap-4">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-8">
            <div className="flex flex-col gap-1">
              <h1 id="tools-title" className="title-page">
                What will you make?
              </h1>
              <p className="text-sm/5 text-muted-foreground">Every tool starts here. Nothing runs until you press Generate.</p>
            </div>
            <div aria-hidden="true" className="lens-texture lens-fade h-8 sm:h-16 sm:flex-1" />
          </div>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {tools.map((tool) => (
              <li key={tool.href}>
                <Link
                  href={tool.href}
                  className="group flex h-full flex-col overflow-clip rounded-xl border bg-card transition-colors hover:bg-muted"
                >
                  <span aria-hidden="true" className="relative block aspect-16/9 overflow-clip bg-media lg:aspect-2/1">
                    {tool.art}
                  </span>
                  <span className="flex flex-col gap-0.75 p-3.5">
                    <span className="flex items-center gap-2">
                      <span className="text-[15px]/4.5 font-semibold">{tool.title}</span>
                      {tool.isNew && <NewBadge />}
                    </span>
                    <span className="text-[13px]/4 text-muted-foreground">{tool.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Rail title="Start from a prompt" hint="Fills the video prompt, nothing else" href="/video" link="Create video">
          <PromptRail />
        </Rail>
        <Rail title="Camera presets" hint="Pick a move for your next video" href="/video/presets" link="View all">
          <TrendingPresets />
        </Rail>
        <Rail title="Start an ad" hint="Pick a format, add your product" href="/studios/marketing" link="Marketing Studio">
          <FormatRail />
        </Rail>
        <Rail title="Direct a scene" hint="Pick a genre, describe the shot" href="/studios/cinema" link="Cinema Studio">
          <GenreRail />
        </Rail>
      </div>
    </ScrollArea>
  )
}
