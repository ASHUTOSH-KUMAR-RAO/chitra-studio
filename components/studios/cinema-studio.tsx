"use client"

import { useId, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  PlusIcon,
  SunIcon,
  VideoIcon,
  Volume1Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react"

import { GenerateButton } from "@/components/studio/generate-button"
import { OptionSelect } from "@/components/studio/option-select"
import {
  GenrePicker,
  RigPicker,
  shot,
} from "@/components/studios/cinema-pickers"
import {
  Composer,
  ComposerPrompt,
  pillClass,
  pillSelectClass,
} from "@/components/studios/composer"
import { StudioGenerations } from "@/components/studios/studio-generations"
import { Spinner } from "@/components/ui/spinner"
import { Toggle } from "@/components/ui/toggle"
import { CINEMA_MODEL, type AspectRatio, type Resolution } from "@/lib/catalog"
import { estimateUsd, type CinemaSettings } from "@/lib/generation"
import { pickedGenre, usePickedPrompt } from "@/lib/studio-draft"
import {
  CINEMA_APERTURES,
  CINEMA_CAMERAS,
  CINEMA_FOCALS,
  CINEMA_GENRES,
  CINEMA_LENSES,
  CINEMA_LIGHTING,
  CINEMA_MOVEMENTS,
} from "@/lib/studios"
import { uploadFile, type Upload } from "@/lib/upload"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

/** The optional first frame, as a pill in the composer. */
function StartFrame({
  value,
  onChange,
  onUploadingChange,
}: {
  value: Upload | null
  onChange: (upload: Upload | null) => void
  onUploadingChange: (uploading: boolean) => void
}) {
  const id = useId()
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function pick(file: File | undefined) {
    if (!file) return
    setUploading(true)
    onUploadingChange(true)
    setError(null)
    try {
      onChange(await uploadFile(file))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The upload failed.")
    } finally {
      setUploading(false)
      onUploadingChange(false)
    }
  }

  if (value) {
    return (
      <span className={cn(pillClass, "px-1.25")}>
        {/* A local preview of the member's own file; nothing to optimize. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value.previewUrl} alt="" className="size-5.5 rounded-sm object-cover" />
        Start frame
        <button
          type="button"
          aria-label="Remove start frame"
          onClick={() => onChange(null)}
          className="flex size-5.5 items-center justify-center rounded-sm text-soft outline-none hover:bg-raised focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <XIcon aria-hidden="true" className="size-3" />
        </button>
      </span>
    )
  }

  return (
    <label
      htmlFor={id}
      // Uploads belong to a user, so visitors sign in first.
      onClick={(event) => {
        if (!session) {
          event.preventDefault()
          router.push("/sign-in")
        }
      }}
      className={cn(
        pillClass,
        "cursor-pointer transition-colors hover:bg-raised has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        error && "text-destructive"
      )}
    >
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={uploading}
        className="sr-only"
        onChange={(event) => {
          void pick(event.target.files?.[0])
          event.target.value = ""
        }}
      />
      {uploading ? <Spinner /> : <PlusIcon aria-hidden="true" className="size-3.5" />}
      {error ?? "Start frame"}
    </label>
  )
}

/**
 * Cinema Studio: set the genre, style and camera from the chips, describe
 * the scene in the composer, and generate. Shots collect in a grid below.
 */
export function CinemaStudio() {
  // Explore can open the studio with a genre already picked.
  const [genre, setGenre] = useState(() => pickedGenre() ?? CINEMA_GENRES[0].id)
  const [prompt, setPrompt] = useState("")
  usePickedPrompt("cinema", setPrompt)
  const [audio, setAudio] = useState(true)
  const [startFrame, setStartFrame] = useState<Upload | null>(null)
  const [uploadingFrame, setUploadingFrame] = useState(false)
  const [camera, setCamera] = useState(CINEMA_CAMERAS[0].id)
  const [lens, setLens] = useState(CINEMA_LENSES[0].id)
  const [focal, setFocal] = useState(CINEMA_FOCALS[0].id)
  const [aperture, setAperture] = useState(CINEMA_APERTURES[0].id)
  const [movement, setMovement] = useState(CINEMA_MOVEMENTS[0].id)
  const [lighting, setLighting] = useState(CINEMA_LIGHTING[0].id)
  const [duration, setDuration] = useState(CINEMA_MODEL.durations[0])
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9")
  const [resolution, setResolution] = useState<Resolution>("720p")

  const settings: CinemaSettings = {
    kind: "cinema",
    prompt,
    genre,
    camera,
    lens,
    focal,
    aperture,
    movement,
    lighting,
    duration,
    aspectRatio,
    resolution,
    audio,
    startFrame: startFrame?.key,
  }

  // The chosen genre sits in the middle of the fan, between its neighbours.
  const at = CINEMA_GENRES.findIndex((candidate) => candidate.id === genre)
  const beside = (offset: number) =>
    CINEMA_GENRES[(at + offset + CINEMA_GENRES.length) % CINEMA_GENRES.length].id

  return (
    <>
      <div className="flex flex-col items-center gap-3">
        <div aria-hidden="true" className="flex max-w-full items-center justify-center overflow-clip py-2">
          <Image
            {...shot(beside(-1))}
            alt=""
            width={250}
            height={156}
            className="h-20 w-32 shrink-0 -rotate-7 rounded-xl object-cover opacity-75 sm:h-28 sm:w-45"
          />
          <Image
            {...shot(genre)}
            alt=""
            width={310}
            height={194}
            loading="eager"
            className="relative h-24 w-38 shrink-0 rounded-[14px] border-2 border-white/20 object-cover sm:h-34 sm:w-54"
          />
          <Image
            {...shot(beside(1))}
            alt=""
            width={250}
            height={156}
            className="h-20 w-32 shrink-0 rotate-7 rounded-xl object-cover opacity-75 sm:h-28 sm:w-45"
          />
        </div>
        <h1 className="text-center title-page">
          Set the camera.{" "}
          <span className="text-primary">Shoot the impossible.</span>
        </h1>
      </div>

      <div className="flex flex-col items-center gap-2.5">
        <div className="flex max-w-full flex-wrap justify-center gap-1 rounded-[20px] border bg-card p-1">
          <GenrePicker value={genre} onValueChange={setGenre} />
          <RigPicker
            label="Style"
            title="Style settings"
            description="How the camera moves and how the scene is lit."
            icon={SunIcon}
            columns={[
              { label: "Movement", choices: CINEMA_MOVEMENTS, value: movement, onValueChange: setMovement },
              { label: "Lighting", choices: CINEMA_LIGHTING, value: lighting, onValueChange: setLighting },
            ]}
          />
          <RigPicker
            label="Camera"
            title="Camera settings"
            description="The camera, lens, focal length and aperture the shot is made on."
            icon={VideoIcon}
            columns={[
              { label: "Camera", choices: CINEMA_CAMERAS, value: camera, onValueChange: setCamera },
              { label: "Lens", choices: CINEMA_LENSES, value: lens, onValueChange: setLens },
              { label: "Focal length", choices: CINEMA_FOCALS, value: focal, onValueChange: setFocal },
              { label: "Aperture", choices: CINEMA_APERTURES, value: aperture, onValueChange: setAperture },
            ]}
          />
        </div>

        <Composer>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5">
            <ComposerPrompt
              id="scene"
              value={prompt}
              // The server refuses a longer scene.
              maxLength={4000}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe your scene, like “A detective studies a photograph under a desk lamp”"
              aria-label="Scene"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <StartFrame
                value={startFrame}
                onChange={setStartFrame}
                onUploadingChange={setUploadingFrame}
              />
              <OptionSelect
                label="Aspect ratio"
                value={aspectRatio}
                onValueChange={setAspectRatio}
                options={CINEMA_MODEL.aspectRatios.map((value) => ({ value, label: value }))}
                className={pillSelectClass}
              />
              <OptionSelect
                label="Resolution"
                value={resolution}
                onValueChange={setResolution}
                options={CINEMA_MODEL.resolutions.map((value) => ({ value, label: value }))}
                className={pillSelectClass}
              />
              <OptionSelect
                label="Duration"
                value={duration}
                onValueChange={setDuration}
                options={CINEMA_MODEL.durations.map((value) => ({
                  value,
                  label: `${value}s`,
                }))}
                className={pillSelectClass}
              />
              <Toggle
                size="sm"
                pressed={audio}
                onPressedChange={setAudio}
                aria-label="Generate audio"
                className={cn(
                  "h-8 rounded-[9px] bg-secondary px-2.5 text-xs font-semibold text-foreground aria-pressed:bg-secondary",
                  !audio && "text-muted-foreground"
                )}
              >
                {audio ? <Volume1Icon /> : <VolumeXIcon />}
                {audio ? "On" : "Off"}
              </Toggle>
            </div>
          </div>
          <GenerateButton
            tall
            // A frame still uploading is not in the settings yet: wait for it,
            // or the shot would be generated, and paid for, without it.
            settings={prompt.trim() && !uploadingFrame ? settings : null}
            estimate={estimateUsd(settings)}
            onStarted={() => setPrompt("")}
          />
        </Composer>
      </div>

      <StudioGenerations
        kind="cinema"
        title="My generations"
        unit="shot"
        empty="Shots you direct show up here."
        onExample={(text) => {
          setPrompt(text)
          document.getElementById("scene")?.focus()
        }}
      />
    </>
  )
}
