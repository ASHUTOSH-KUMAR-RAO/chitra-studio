"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { PencilIcon, SparklesIcon, Volume1Icon, VolumeXIcon } from "lucide-react"

import { PresetPhoto } from "@/components/preset-photo"
import { Rail } from "@/components/studio/studio-layout"
import { GenerateButton } from "@/components/studio/generate-button"
import { OptionSelect } from "@/components/studio/option-select"
import { UploadSlot } from "@/components/studio/upload-slot"
import { buttonVariants } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Toggle } from "@/components/ui/toggle"
import { RailTabs } from "@/components/video/rail-tabs"
import {
  VIDEO_MODELS,
  type AspectRatio,
  type Resolution,
} from "@/lib/catalog"
import type { VideoSettings } from "@/lib/generation"
import type { Upload } from "@/lib/upload"
import { setVideoPrompt, useSelectedPreset, useVideoPrompt } from "@/lib/video-draft"
import { cn } from "@/lib/utils"

const promptToggleClass =
  "rounded-md bg-secondary text-xs font-semibold text-foreground aria-pressed:bg-secondary"

/** Keeps a setting when the new model offers it, else takes the model's first. */
function keep<T>(options: readonly T[], current: T) {
  return options.includes(current) ? current : options[0]
}

/** The generation controls shared by every Create Video screen. */
export function ControlRail() {
  const router = useRouter()
  const preset = useSelectedPreset()
  const prompt = useVideoPrompt()
  const [enhance, setEnhance] = useState(true)
  const [audio, setAudio] = useState(true)
  const [modelId, setModelId] = useState(VIDEO_MODELS[0].id)
  const [duration, setDuration] = useState(5)
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9")
  const [resolution, setResolution] = useState<Resolution>("720p")
  const [startFrame, setStartFrame] = useState<Upload | null>(null)
  const [endFrame, setEndFrame] = useState<Upload | null>(null)

  const model = VIDEO_MODELS.find((candidate) => candidate.id === modelId)!
  const takesEndFrame = model.frames === "start-and-end"

  function changeModel(id: string) {
    const next = VIDEO_MODELS.find((candidate) => candidate.id === id)!
    setModelId(id)
    setDuration(keep(next.durations, duration))
    setAspectRatio(keep(next.aspectRatios, aspectRatio))
    setResolution(keep(next.resolutions, resolution))
    if (next.frames !== "start-and-end") setEndFrame(null)
  }

  const settings: VideoSettings = {
    kind: "video",
    prompt,
    model: model.id,
    preset: preset.slug,
    duration,
    aspectRatio,
    resolution,
    audio,
    enhance,
    startFrame: startFrame?.key,
    // An end frame only counts once there is a start frame to pair it with.
    endFrame: startFrame ? endFrame?.key : undefined,
  }

  return (
    <Rail>
      <RailTabs />

      <div className="shrink-0 overflow-clip rounded-xl bg-media text-media-foreground">
        <div className="relative h-32 w-full">
          <PresetPhoto slug={preset.slug} sizes="(min-width: 1024px) 332px, 100vw" loading="eager" />
        </div>
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm/5 font-semibold text-media-accent">
              {preset.name}
            </p>
            <p className="text-xs/4 text-media-muted">Camera preset</p>
          </div>
          <Link
            href="/video/presets"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "shrink-0 gap-1.5 rounded-md text-xs font-semibold text-foreground"
            )}
          >
            <PencilIcon data-icon="inline-start" />
            Change
          </Link>
        </div>
      </div>

      <div className="flex shrink-0 gap-2 rounded-xl border bg-card p-2">
        <UploadSlot
          kind="image"
          label="Start frame"
          optional
          value={startFrame}
          onChange={setStartFrame}
          className="h-26 flex-1"
        />
        <UploadSlot
          kind="image"
          label={takesEndFrame ? "End frame" : "Not on this model"}
          optional={takesEndFrame}
          // The last frame needs a first one, and a model that takes both.
          disabled={!takesEndFrame || !startFrame}
          value={endFrame}
          onChange={setEndFrame}
          className="h-26 flex-1"
        />
      </div>

      <InputGroup className="min-h-42 shrink-0 rounded-xl">
        <InputGroupAddon align="block-start" className="px-3 pt-3">
          <Label htmlFor="prompt" className="text-xs/4 text-muted-foreground">
            Prompt
          </Label>
        </InputGroupAddon>
        <InputGroupTextarea
          id="prompt"
          value={prompt}
          onChange={(event) => setVideoPrompt(event.target.value)}
          placeholder="Describe your video, like “A woman walking through a neon-lit city”"
          className="px-3 py-1.5 text-sm/5.25 placeholder:text-faint md:text-sm/5.25"
        />
        <InputGroupAddon align="block-end" className="gap-1.5 px-3 pb-3">
          <Toggle
            size="sm"
            pressed={enhance}
            onPressedChange={setEnhance}
            aria-label="Enhance the prompt"
            className={cn(promptToggleClass, !enhance && "text-muted-foreground")}
          >
            <SparklesIcon className={cn(enhance && "fill-primary text-primary")} />
            {enhance ? "Enhance on" : "Enhance off"}
          </Toggle>
          <Toggle
            size="sm"
            pressed={audio}
            onPressedChange={setAudio}
            aria-label="Generate audio"
            className={cn(promptToggleClass, !audio && "text-muted-foreground")}
          >
            {audio ? <Volume1Icon /> : <VolumeXIcon />}
            {audio ? "Audio on" : "Audio off"}
          </Toggle>
        </InputGroupAddon>
      </InputGroup>

      <OptionSelect
        stacked
        label="Model"
        value={model.id}
        onValueChange={changeModel}
        options={VIDEO_MODELS.map((candidate) => ({
          value: candidate.id,
          label: candidate.name,
          description: candidate.description,
        }))}
      />

      <div className="grid shrink-0 grid-cols-3 gap-2">
        <OptionSelect
          label="Duration"
          value={duration}
          onValueChange={setDuration}
          options={model.durations.map((value) => ({ value, label: `${value}s` }))}
        />
        <OptionSelect
          label="Aspect ratio"
          value={aspectRatio}
          onValueChange={setAspectRatio}
          options={model.aspectRatios.map((value) => ({ value, label: value }))}
        />
        <OptionSelect
          label="Resolution"
          value={resolution}
          onValueChange={setResolution}
          options={model.resolutions.map((value) => ({ value, label: value }))}
        />
      </div>

      <GenerateButton
        settings={prompt.trim() ? settings : null}
        estimate={duration * model.usdPerSecond(resolution, audio)}
        missing="Add a prompt to generate"
        onStarted={() => router.push("/video/history")}
      />
    </Rail>
  )
}
