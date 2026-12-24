"use client"

/** Cinema Studio's chips, and the dialogs they open. */
import { useState } from "react"
import Image from "next/image"
import { CheckIcon, type LucideIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { photo } from "@/lib/media"
import { CINEMA_GENRES, findChoice, genrePhoto, type Choice } from "@/lib/studios"
import { cn } from "@/lib/utils"

const chipClass =
  "flex h-8 min-w-0 items-center gap-1.75 rounded-full bg-secondary pr-3 pl-2.5 text-xs outline-none transition-colors hover:bg-raised focus-visible:ring-3 focus-visible:ring-ring/50"

const dialogClass =
  "flex flex-col gap-0 rounded-[18px] bg-card p-0 ring-border"

function DialogBar({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex h-13 shrink-0 items-center px-4">
      <DialogTitle className="font-sans text-sm font-semibold">{title}</DialogTitle>
      <DialogDescription className="sr-only">{description}</DialogDescription>
    </div>
  )
}

/** A genre's photo, for an image with a size of its own. */
export function shot(id: string) {
  const { src, position } = photo(genrePhoto(id))
  return { src, style: { objectPosition: position } }
}

/** The genre chip, and the dialog it opens: a preview beside the list. */
export function GenrePicker({
  value,
  onValueChange,
}: {
  value: string
  onValueChange: (value: string) => void
}) {
  const [previewing, setPreviewing] = useState<string | null>(null)
  const selected = findChoice(CINEMA_GENRES, value)!
  const preview = findChoice(CINEMA_GENRES, previewing) ?? selected

  return (
    <Dialog onOpenChange={() => setPreviewing(null)}>
      <DialogTrigger className={cn(chipClass, "pl-1.25")}>
        <Image
          {...shot(selected.id)}
          alt=""
          width={22}
          height={22}
          className="size-5.5 shrink-0 rounded-full object-cover"
        />
        <span className="text-muted-foreground">Genre:</span>
        <span className="font-semibold">{selected.name}</span>
      </DialogTrigger>
      <DialogContent className={cn(dialogClass, "sm:max-w-140")}>
        <DialogBar title="Genre" description="Sets the pacing and mood of the shot." />
        <div className="flex gap-2 px-2 pb-2 max-sm:flex-col">
          <div className="flex min-h-48 flex-1 flex-col items-center justify-center gap-4 rounded-xl bg-panel p-4">
            <Image
              {...shot(preview.id)}
              alt=""
              width={200}
              height={200}
              className="size-32 rounded-full object-cover sm:size-50"
            />
            <p className="max-w-60 text-center text-xs/4.25 text-muted-foreground">
              {preview.direction.replace(/^[^:]+:\s*/, "") ||
                "No genre: the scene sets its own pacing and mood."}
            </p>
          </div>
          <ul className="flex shrink-0 flex-col gap-0.5 sm:w-50">
            {CINEMA_GENRES.map((genre) => (
              <li key={genre.id}>
                <button
                  type="button"
                  aria-pressed={genre.id === value}
                  onClick={() => onValueChange(genre.id)}
                  onPointerEnter={() => setPreviewing(genre.id)}
                  onFocus={() => setPreviewing(genre.id)}
                  className="flex h-12 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-sm text-subtle outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-secondary aria-pressed:font-semibold aria-pressed:text-foreground"
                >
                  <Image
                    {...shot(genre.id)}
                    alt=""
                    width={30}
                    height={30}
                    className="size-7.5 shrink-0 rounded-full object-cover"
                  />
                  <span className="flex-1">{genre.name}</span>
                  {genre.id === value && (
                    <CheckIcon aria-hidden="true" className="size-4 text-primary" strokeWidth={2.5} />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}

type RigColumn = {
  label: string
  choices: readonly Choice[]
  value: string
  onValueChange: (value: string) => void
}

/** A chip that opens one column of options per part of the rig. */
export function RigPicker({
  label,
  title,
  description,
  icon: Icon,
  columns,
}: {
  label: string
  title: string
  description: string
  icon: LucideIcon
  columns: RigColumn[]
}) {
  // The chip names what was picked; parts left on Auto go unmentioned.
  const picked = columns.flatMap((column) => {
    const choice = findChoice(column.choices, column.value)
    return choice && choice.id !== "auto" ? [choice.name] : []
  })

  return (
    <Dialog>
      <DialogTrigger className={chipClass}>
        <Icon aria-hidden="true" className="size-3.5 shrink-0 text-soft" />
        <span className="text-muted-foreground">{label}:</span>
        <span className="truncate font-semibold">{picked.join(", ") || "Auto"}</span>
      </DialogTrigger>
      <DialogContent
        className={cn(dialogClass, columns.length > 2 ? "sm:max-w-180" : "sm:max-w-100")}
      >
        <DialogBar title={title} description={description} />
        <div
          className={cn(
            "grid max-h-[70dvh] gap-2 overflow-y-auto px-2 pb-2",
            columns.length > 2 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2"
          )}
        >
          {columns.map((column) => (
            <fieldset
              key={column.label}
              className="flex flex-col gap-1.5 rounded-xl bg-panel px-2 pt-3 pb-2"
            >
              <legend className="float-left pb-1 text-center text-[10px]/3.5 font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                {column.label}
              </legend>
              {column.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={choice.id === column.value}
                  onClick={() => column.onValueChange(choice.id)}
                  className="flex h-11 items-center justify-center rounded-full border-[1.5px] border-transparent bg-muted px-2 text-center text-[13px]/4 font-medium text-soft outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:font-semibold aria-pressed:text-primary"
                >
                  {choice.name}
                </button>
              ))}
            </fieldset>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
