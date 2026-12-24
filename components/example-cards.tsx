import Image from "next/image"
import Link from "next/link"
import { ArrowUpLeftIcon } from "lucide-react"

import { ScriptWave } from "@/components/art/waveform"
import { EXAMPLE_PROMPTS } from "@/lib/examples"
import { photo } from "@/lib/media"

/** Fills the history panel from `lg` up; a single column that scrolls below it. */
function Frame({ note, className, children }: { note: React.ReactNode; className: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-4 pb-4 lg:h-full">
      <div className="flex flex-col gap-1">
        <h3 className="text-base/6 font-semibold">Start from an example</h3>
        <p className="text-[13px]/4.75 text-muted-foreground">{note}</p>
      </div>
      <ul className={`grid gap-3 lg:min-h-0 lg:flex-1 ${className}`}>{children}</ul>
    </div>
  )
}

const cardClass =
  "flex size-full flex-col overflow-clip rounded-[12px] border bg-card text-left transition-colors hover:bg-muted"

function CardText({ children }: { children: string }) {
  return (
    <span className="flex items-start gap-3 px-3.5 py-3 text-[13px]/4.75">
      <span className="flex-1">{children}</span>
      <ArrowUpLeftIcon aria-hidden="true" className="size-4 shrink-0 text-primary" />
    </span>
  )
}

export function ImageExamples({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <Frame
      className="lg:grid-cols-3"
      note={
        <>
          It fills the form and generates nothing. These are{" "}
          <Link href="/credits" className="underline underline-offset-2">
            stock photos
          </Link>
          , not results.
        </>
      }
    >
      {EXAMPLE_PROMPTS.image.map(({ prompt, shot }) => (
        <li key={prompt}>
          <button type="button" onClick={() => onPick(prompt)} className={cardClass}>
            <span className="relative block aspect-4/3 w-full lg:aspect-auto lg:min-h-48 lg:flex-1">
              <Image src={photo(shot).src} alt="" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" />
            </span>
            <CardText>{prompt}</CardText>
          </button>
        </li>
      ))}
    </Frame>
  )
}

export function AudioExamples({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <Frame className="lg:auto-rows-fr" note="It fills the form and generates nothing.">
      {EXAMPLE_PROMPTS.audio.map((script) => (
        <li key={script}>
          <button type="button" onClick={() => onPick(script)} className={cardClass}>
            <span className="relative block min-h-20 w-full flex-1 text-primary">
              <ScriptWave text={script} className="absolute inset-x-3.5 inset-y-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.75rem)]" />
            </span>
            <CardText>{script}</CardText>
          </button>
        </li>
      ))}
    </Frame>
  )
}
