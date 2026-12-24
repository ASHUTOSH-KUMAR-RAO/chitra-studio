"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CheckIcon, DownloadIcon, PlayIcon, TriangleAlertIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Photo } from "@/components/landing/photo"
import { HERO } from "@/lib/media"
import { Mark } from "@/components/brand/mark"
import { LensLines } from "@/components/landing/lens-lines"
import { Loading } from "@/components/loading"
import { JobMeta } from "@/components/studio/job-meta"
import { MediaViewer } from "@/components/studio/media-viewer"
import { RunStatus } from "@/components/studio/run-status"
import { EDIT_MODES, EDIT_STEPS, getVideoModel } from "@/lib/catalog"
import { editDuration, type Job } from "@/lib/generation"
import { useJobs, useJobsLoading } from "@/lib/jobs"
import { getPreset } from "@/lib/presets"
import { setVideoPrompt } from "@/lib/video-draft"
import { cn } from "@/lib/utils"

const frameClass =
  "relative flex h-122 min-w-0 flex-1 flex-col max-sm:h-72 max-sm:flex-none items-center justify-center gap-7 overflow-clip rounded-xl border border-media-line bg-media text-media-foreground"

function FailedFrame({ message }: { message?: string }) {
  return (
    <div className={cn(frameClass, "gap-4.5 px-8 text-center")}>
      <TriangleAlertIcon aria-hidden="true" className="size-9 text-destructive" />
      <div className="flex flex-col items-center gap-1.5">
        <p className="text-base/6 font-semibold">
          Generation failed
        </p>
        <p className="max-w-md text-[13px]/4.75 text-media-muted">
          {message}
        </p>
      </div>
    </div>
  )
}

/** The edit workflow's steps, with the ones already done checked off. */
function Steps({ current }: { current?: string }) {
  const active = Math.max(0, EDIT_STEPS.indexOf(current as (typeof EDIT_STEPS)[number]))

  return (
    <ol className="flex w-75 flex-col gap-3.5 text-sm">
      {EDIT_STEPS.map((step, index) => (
        <li
          key={step}
          aria-current={index === active ? "step" : undefined}
          className={cn(
            "flex items-center gap-3",
            index < active && "text-media-muted",
            index === active && "font-semibold",
            index > active && "text-media-muted"
          )}
        >
          <span
            className={cn(
              "flex size-5.5 shrink-0 items-center justify-center rounded-full border-2",
              index < active && "border-media-accent bg-media-accent text-black",
              index === active && "border-media-accent",
              index > active && "border-media-line"
            )}
          >
            {index < active && <CheckIcon aria-hidden="true" className="size-3" strokeWidth={3.5} />}
            {index === active && <span className="size-2 rounded-full bg-media-accent" />}
          </span>
          {step}
        </li>
      ))}
    </ol>
  )
}

function PendingFrame({ job }: { job: Job }) {
  const settings = job.settings

  return (
    <RunStatus job={job}>
      {({ step, lost }) =>
        lost ? (
          <div className={cn(frameClass, "px-8 text-center")}>
            <p className="max-w-md text-[13px]/4.75 text-media-muted">
              Lost the connection to this generation. Reload to check on it again.
            </p>
          </div>
        ) : (
          <div className={cn(frameClass, "gap-4 px-6 text-center max-sm:h-auto max-sm:min-h-72 max-sm:py-5")}>
            {/* The lens lines pull into focus. They loop: no progress is implied. */}
            <LensLines
              still
              className="pull-focus mask-radial-from-40% mask-radial-to-72% h-32 w-full max-w-md shrink-0 [--lens-accent:var(--media-accent)] [--lens-line:var(--media-line)]"
            />
            <Mark blink className="size-9 shrink-0 text-media-accent" />
            <div className="flex max-w-full flex-col items-center gap-1.5">
              <p className="text-base/6 font-semibold">
                {settings.kind === "video-edit"
                  ? settings.mode === "motion"
                    ? "Transferring the motion"
                    : "Swapping the element"
                  : (step ?? "Starting")}
              </p>
              <p className="text-[13px]/4 text-media-muted">
                This takes a few minutes. You can keep creating.
              </p>
            </div>
            {settings.kind === "video-edit" && <Steps current={step} />}
          </div>
        )
      }
    </RunStatus>
  )
}

function JobFrame({ job }: { job: Job }) {
  const [viewing, setViewing] = useState<number | null>(null)
  const output = job.outputs[0]

  if (job.status === "completed" && output) {
    return (
      <div className={cn(frameClass, "group")}>
        <button
          type="button"
          aria-label="Open video"
          onClick={() => setViewing(0)}
          className="absolute inset-0 flex items-center justify-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          {/* The first frame as a still; the viewer does the playing. */}
          <video
            src={`${output.url}#t=0.1`}
            preload="metadata"
            muted
            playsInline
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none size-full object-contain"
          />
          <span className="absolute flex size-16 items-center justify-center rounded-full bg-black/65 text-media-foreground transition-transform group-hover:scale-105">
            <PlayIcon className="size-6 translate-x-0.5 fill-current" />
          </span>
        </button>
        <MediaViewer job={job} index={viewing} onIndexChange={setViewing} />
        <a
          href={`${output.url}&download`}
          aria-label="Download"
          className={cn(
            buttonVariants({ variant: "secondary", size: "icon" }),
            "absolute top-3 right-3 rounded-md bg-background/60"
          )}
        >
          <DownloadIcon />
        </a>
      </div>
    )
  }

  if (job.status === "error") return <FailedFrame message={job.error} />

  return <PendingFrame job={job} />
}

function describe(job: Job) {
  const settings = job.settings

  if (settings.kind === "video") {
    const preset = getPreset(settings.preset)
    return {
      title: getVideoModel(settings.model)?.name ?? settings.model,
      specs: [
        settings.resolution,
        `${settings.duration}s`,
        settings.aspectRatio,
        ...(preset && preset.direction ? [preset.name] : []),
      ],
    }
  }
  if (settings.kind === "video-edit") {
    return {
      title: EDIT_MODES.find((mode) => mode.id === settings.mode)!.name,
      specs: [settings.resolution, `${editDuration(settings.clipDuration)}s`],
    }
  }
  return { title: "", specs: [] }
}

/** The empty history: three prompts to start from. Choosing one only fills the form. */
function ExamplePrompts() {
  const router = useRouter()

  function choose(prompt: string) {
    setVideoPrompt(prompt)
    // Below `lg` the form is on another screen; beside it, move to the prompt.
    if (window.matchMedia("(max-width: 1023px)").matches) router.push("/video")
    else document.getElementById("prompt")?.focus()
  }

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-base/6 font-semibold">Nothing here yet</h2>
          <p className="text-sm text-muted-foreground">
            Start from an example. It fills the prompt and generates nothing.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {HERO.map((example) => (
            <li key={example.id}>
              <button
                type="button"
                onClick={() => choose(example.prompt)}
                className="group flex w-full flex-col overflow-clip rounded-xl bg-media text-left text-media-foreground"
              >
                <span className="relative block aspect-4/3 w-full">
                  <Photo id={`show-${example.id}`} sizes="(min-width: 640px) 25vw, 100vw" />
                </span>
                <span className="px-3 py-2.5 text-[13px]/4 font-semibold group-hover:text-media-accent">
                  {example.prompt}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ScrollArea>
  )
}

const EDIT_HELP = [
  ["Add a clip", "Upload the video whose motion or contents you want to work from."],
  ["Say what changes", "Add images of characters or objects, write a prompt, or both."],
  ["Generate", "The estimated cost shows under Generate before you start."],
]

function EditHowItWorks() {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="flex max-w-2xl flex-col gap-5 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-base/6 font-semibold">How it works</h2>
          <p className="text-sm text-muted-foreground">Clips you edit show up here.</p>
        </div>
        <ol className="flex flex-col gap-4">
          {EDIT_HELP.map(([title, text], index) => (
            <li key={title} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">
                {index + 1}
              </span>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-sm/5 font-semibold">{title}</h3>
                <p className="text-[13px]/5 text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </ScrollArea>
  )
}

/** The user's videos of one kind, newest first. */
export function JobFeed({ kind }: { kind: "video" | "video-edit" }) {
  const jobs = useJobs(kind)
  const loading = useJobsLoading(kind)

  if (loading) return <Loading label="Loading your history" />

  if (jobs.length === 0) {
    return kind === "video" ? <ExamplePrompts /> : <EditHowItWorks />
  }

  return (
    <ScrollArea className="min-h-0 flex-1">
      <ul className="flex flex-col gap-4 px-4 pb-4">
        {jobs.map((job) => (
          <li key={job.id} className="flex shrink-0 gap-4 max-sm:flex-col max-sm:gap-3">
            <JobFrame job={job} />
            <JobMeta job={job} {...describe(job)} />
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}
