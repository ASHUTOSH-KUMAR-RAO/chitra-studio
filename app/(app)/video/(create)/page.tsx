import type { Metadata } from "next"
import { PlayIcon } from "lucide-react"

import { PresetArt } from "@/components/art/preset-art"
import { ScrollArea } from "@/components/ui/scroll-area"
import { PanelHeader, PanelTabs } from "@/components/video/panel"
import { VIDEO_MODELS } from "@/lib/catalog"

export const metadata: Metadata = { title: "Create video" }

function Step({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <li className="flex min-w-0 flex-col gap-4">
      {children}
      <div className="flex flex-col gap-2">
        <h2 className="text-base/6 font-semibold">{title}</h2>
        <p className="text-[13px]/4.75 text-muted-foreground">{description}</p>
      </div>
    </li>
  )
}

export default function CreateVideoPage() {
  return (
    <>
      <PanelHeader>
        <PanelTabs />
      </PanelHeader>
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-9 px-5 pt-8 pb-8 xl:px-12 xl:pt-12 xl:pb-12">
          <div className="flex flex-col gap-2.5">
            <h1 className="text-xl/7 font-semibold">
              Make a video from a prompt or an image
            </h1>
            <p className="text-sm/5 text-muted-foreground">
              Camera presets for every move, {VIDEO_MODELS.length} video models,
              and start and end frames when you need control.
            </p>
          </div>

          <ol className="grid gap-6 xl:grid-cols-3">
            <Step
              title="Add an image"
              description="Pin the first and last frame, or skip it and describe the shot"
            >
              <div
                aria-hidden="true"
                className="relative flex h-59 flex-col items-center justify-center gap-2 overflow-clip rounded-[16px] border border-dashed border-media-line bg-media text-media-foreground"
              >
                <span className="text-sm font-semibold">Add a frame</span>
                <span className="text-xs/4 text-media-muted">
                  or start from a prompt alone
                </span>
                <PresetArt
                  slug="general"
                  className="absolute -bottom-7 left-4 h-22 w-33 -rotate-7 rounded-lg border-2 border-media-accent"
                />
              </div>
            </Step>

            <Step
              title="Choose a preset"
              description="Pick a camera move, or keep General for full control"
            >
              <div
                aria-hidden="true"
                className="flex h-59 items-center justify-center gap-2.5 overflow-clip rounded-[16px] bg-media"
              >
                <PresetArt slug="low-angle" className="h-37.5 w-24 shrink-0 rounded-lg opacity-60" />
                <PresetArt slug="360-orbit" className="h-46 w-33 shrink-0 rounded-[12px] border-2 border-media-accent" />
                <PresetArt slug="timelapse" className="h-37.5 w-24 shrink-0 rounded-lg opacity-60" />
              </div>
            </Step>

            <Step
              title="Get your video"
              description="Generate shows the estimated cost before you start"
            >
              <div
                aria-hidden="true"
                className="flex h-59 items-center justify-center overflow-clip rounded-[16px] bg-media"
              >
                <div className="relative flex h-4/5 w-[86%] items-center justify-center overflow-clip rounded-xl border-3 border-media-foreground">
                  <PresetArt slug="fpv-drone" className="absolute inset-0 size-full" />
                  <span className="relative flex size-11 items-center justify-center rounded-full bg-black/65 text-media-foreground">
                    <PlayIcon className="size-4 fill-current" />
                  </span>
                </div>
              </div>
            </Step>
          </ol>
        </div>
      </ScrollArea>
    </>
  )
}
