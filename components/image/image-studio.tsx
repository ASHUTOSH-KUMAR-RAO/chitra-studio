"use client"

import { useState } from "react"
import { DownloadIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react"

import { Loading } from "@/components/loading"
import { ExamplePrompts } from "@/components/example-prompts"
import { GenerateButton } from "@/components/studio/generate-button"
import { MediaViewer } from "@/components/studio/media-viewer"
import { OptionSelect } from "@/components/studio/option-select"
import { RunStatus } from "@/components/studio/run-status"
import { UploadSlot } from "@/components/studio/upload-slot"
import { Rail, StudioLayout } from "@/components/studio/studio-layout"
import { PanelTitle, ToolHeading } from "@/components/studio/tool-heading"
import { Panel, PanelHeader } from "@/components/video/panel"
import { Button, buttonVariants } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  IMAGE_ASPECT_RATIOS,
  IMAGE_MAX_COUNT,
  IMAGE_MODELS,
  getImageModel,
  type ImageAspectRatio,
} from "@/lib/catalog"
import { EXAMPLE_PROMPTS } from "@/lib/examples"
import type { ImageSettings, Job } from "@/lib/generation"
import { removeJob, useJobs, useJobsLoading } from "@/lib/jobs"
import { usePickedPrompt } from "@/lib/studio-draft"
import type { Upload } from "@/lib/upload"
import { cn } from "@/lib/utils"

// `min-w-0` keeps a tile's contents from widening it past its share of the row.
const tileClass = "relative min-w-0 overflow-clip rounded-[12px] bg-card"

/**
 * Sizes a tile for the justified rows of the gallery. Every tile starts at
 * the row height and grows in proportion to its ratio, so the tiles of a row
 * fill its width at one shared height, whatever their shapes.
 */
function tileStyle(aspectRatio: string) {
  const [width, height] = aspectRatio.split(":").map(Number)
  const ratio = width / height
  return {
    aspectRatio: `${width} / ${height}`,
    flexGrow: ratio,
    flexBasis: `calc(var(--row) * ${ratio})`,
  }
}

function RemoveButton({ job }: { job: Job }) {
  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label="Remove"
      onClick={() => removeJob("image", job.id)}
      className="rounded-md bg-background/60"
    >
      <Trash2Icon />
    </Button>
  )
}

/** One job's tiles: its images, or a placeholder per image while it runs. */
function JobTiles({ job }: { job: Job }) {
  const [viewing, setViewing] = useState<number | null>(null)
  const settings = job.settings as ImageSettings
  const style = tileStyle(settings.aspectRatio)
  const model = getImageModel(settings.model)?.name ?? settings.model

  if (job.status === "error") {
    return (
      <li
        style={style}
        className={cn(tileClass, "flex flex-col items-center justify-center gap-2 border p-2 text-center sm:gap-3 sm:p-6")}
      >
        <TriangleAlertIcon aria-hidden="true" className="size-7 text-destructive" />
        <p className="text-xs/4.5 text-muted-foreground">
          {job.error}
        </p>
        <RemoveButton job={job} />
      </li>
    )
  }

  if (job.status === "pending") {
    return (
      <RunStatus job={job}>
        {({ lost }) =>
          Array.from({ length: settings.count }, (_, index) => (
            <li
              key={index}
              style={style}
              className={cn(tileClass, "flex flex-col items-center justify-center gap-3 border text-center")}
            >
              {lost ? (
                <p className="px-6 text-xs/4.5 text-muted-foreground">
                  Lost the connection. Reload to check again.
                </p>
              ) : (
                <>
                  <Spinner className="size-9 text-primary" />
                  <p className="text-sm font-semibold">Generating</p>
                  <p className="text-xs text-muted-foreground">
                    {model} · {settings.aspectRatio}
                  </p>
                </>
              )}
            </li>
          ))
        }
      </RunStatus>
    )
  }

  return job.outputs.map((output, index) => (
    <li key={output.url} style={style} className={cn(tileClass, "group")}>
      <button
        type="button"
        aria-label="Open image"
        onClick={() => setViewing(index)}
        className="size-full cursor-zoom-in outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        {/* Served through a signed redirect, which the image optimizer cannot follow. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={output.url}
          alt={settings.prompt}
          loading="lazy"
          className="size-full object-cover"
        />
      </button>
      {/* One viewer per job, so stepping stays within its batch. */}
      {index === 0 && (
        <MediaViewer job={job} index={viewing} onIndexChange={setViewing} />
      )}
      <div className="absolute top-2.5 right-2.5 flex gap-1.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        <a
          href={`${output.url}&download`}
          aria-label="Download"
          className={cn(
            buttonVariants({ variant: "secondary", size: "icon" }),
            "rounded-md bg-background/60"
          )}
        >
          <DownloadIcon />
        </a>
        <RemoveButton job={job} />
      </div>
    </li>
  ))
}

/** Create Image: the controls, and beside them the user's images. */
export function ImageStudio() {
  const jobs = useJobs("image")
  const loading = useJobsLoading("image")
  const [prompt, setPrompt] = useState("")
  usePickedPrompt("image", setPrompt)
  const [modelId, setModelId] = useState(IMAGE_MODELS[0].id)
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>("3:4")
  const [count, setCount] = useState(1)
  const [references, setReferences] = useState<Upload[]>([])

  const model = getImageModel(modelId)!
  const attached = references.slice(0, model.maxReferences)

  const settings: ImageSettings = {
    kind: "image",
    prompt,
    model: model.id,
    aspectRatio,
    count,
    references: attached.map((reference) => reference.key),
  }

  function fill(text: string) {
    setPrompt(text)
    document.getElementById("image-prompt")?.focus()
  }

  return (
    <StudioLayout>
      <Rail>
        <ToolHeading>Create image</ToolHeading>

        <section className="flex shrink-0 flex-col gap-2 rounded-xl border bg-card p-2.5">
          <div className="flex items-center justify-between text-xs/4">
            <h2 className="font-semibold">Reference images</h2>
            <span className="text-muted-foreground">
              {model.maxReferences === 0 ? "Not on this model" : `Optional, ${attached.length} of ${model.maxReferences}`}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {attached.map((reference, index) => (
              <UploadSlot
                key={reference.key}
                kind="image"
                label="Reference"
                value={reference}
                onChange={() => setReferences(references.filter((_, at) => at !== index))}
                className="size-16 shrink-0 p-0 [&>span]:hidden"
              />
            ))}
            {attached.length < model.maxReferences && (
              <UploadSlot
                // A fresh slot after each upload.
                key={attached.length}
                kind="image"
                label={attached.length === 0 ? "Add an image to edit it" : ""}
                value={null}
                onChange={(upload) => upload && setReferences([...attached, upload])}
                className={attached.length === 0 ? "h-24 w-full" : "size-16 shrink-0 gap-0"}
              />
            )}
          </div>
        </section>

        <InputGroup className="min-h-42 shrink-0 rounded-xl">
          <InputGroupAddon align="block-start" className="px-3 pt-3">
            <Label htmlFor="image-prompt" className="text-xs/4 text-muted-foreground">
              Prompt
            </Label>
          </InputGroupAddon>
          <InputGroupTextarea
            id="image-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={attached.length > 0 ? "Describe how to change the reference" : "Describe the scene you imagine"}
            className="px-3 py-1.5 text-sm/5.25 placeholder:text-faint md:text-sm/5.25"
          />
        </InputGroup>

        <OptionSelect
          stacked
          label="Model"
          value={model.id}
          onValueChange={setModelId}
          options={IMAGE_MODELS.map((candidate) => ({
            value: candidate.id,
            label: candidate.name,
            description: candidate.description,
          }))}
        />

        <div className="grid shrink-0 grid-cols-2 gap-2">
          <OptionSelect
            label="Aspect ratio"
            value={aspectRatio}
            onValueChange={setAspectRatio}
            options={IMAGE_ASPECT_RATIOS.map((value) => ({ value, label: value }))}
          />
          <OptionSelect
            label="Number of images"
            value={count}
            onValueChange={setCount}
            options={Array.from({ length: IMAGE_MAX_COUNT }, (_, index) => ({
              value: index + 1,
              label: index === 0 ? "1 image" : `${index + 1} images`,
            }))}
          />
        </div>

        <GenerateButton
          settings={prompt.trim() ? settings : null}
          estimate={count * model.usdPerImage}
          missing="Add a prompt to generate"
          onStarted={() => setPrompt("")}
        />
      </Rail>

      <Panel>
        <PanelHeader>
          <PanelTitle>History</PanelTitle>
        </PanelHeader>
        <ScrollArea className="min-h-0 flex-1">
          {loading ? (
            <Loading label="Loading your history" />
          ) : jobs.length === 0 ? (
            <div className="px-4 pt-6 pb-8">
              <ExamplePrompts prompts={EXAMPLE_PROMPTS.image} onPick={fill} />
            </div>
          ) : (
            <ul className="flex flex-wrap items-start gap-1.5 px-4 pb-4 [--row:130px] sm:[--row:220px]">
              {jobs.map((job) => (
                <JobTiles key={job.id} job={job} />
              ))}
              {/* Takes up what is left of the last row, so its tiles keep the row height. */}
              <li aria-hidden="true" className="h-0 grow-[1000]" />
            </ul>
          )}
        </ScrollArea>
      </Panel>
    </StudioLayout>
  )
}
