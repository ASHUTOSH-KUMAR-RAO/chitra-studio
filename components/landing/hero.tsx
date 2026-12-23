"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { PauseIcon, PlayIcon } from "lucide-react"

import { EXAMPLES, SceneStack } from "@/components/art/scenes"
import { LensLines } from "@/components/landing/lens-lines"
import { LensStage } from "@/components/landing/lens-stage"
import { usePromptCycle } from "@/components/landing/use-prompt-cycle"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [paused, setPaused] = useState(false)
  const { index, text } = usePromptCycle(visible && !paused)

  useEffect(() => {
    const sight = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    sight.observe(section.current!)
    return () => sight.disconnect()
  }, [])

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      data-live
      data-paused={paused || !visible || undefined}
      className="relative flex min-h-[calc(100svh-11rem)] flex-col justify-center gap-8 py-6 max-lg:items-center max-lg:justify-start max-lg:gap-3 max-lg:py-0 max-lg:text-center"
    >
      {/* Full width, and quieter on the side the text is on. */}
      <LensLines
        anchor={lens}
        radius={0.49}
        paused={paused}
        className="absolute inset-0 size-full lg:mask-[linear-gradient(90deg,rgb(0_0_0/0.3),rgb(0_0_0/0.3)_35%,#000_60%)] max-lg:mask-b-from-45%"
      />

      <div
        ref={lens}
        className="aspect-square w-[min(100%,16rem)] max-lg:relative lg:absolute lg:top-1/2 lg:right-[-4vw] lg:w-[min(45.5rem,52vw,calc(100svh-9rem))] lg:-translate-y-1/2"
      >
        {/* The scene shows through the open middle of the lens. */}
        <div className="absolute inset-[15%] overflow-clip rounded-full">
          <SceneStack index={index} />
        </div>
        <LensStage follow={!paused} />
      </div>

      <div className="relative flex flex-col items-start gap-6 px-4 max-lg:items-center max-lg:gap-3 sm:px-6 lg:max-w-[min(42rem,50vw)] lg:px-12">
        <h1 id="hero-title" className="font-display text-[clamp(2.5rem,5vw,5rem)]/[1.15]">
          <span className="block">Picture it.</span> <span className="block">Then make it.</span>
        </h1>
        <p className="max-w-[44ch] text-base/7 text-muted-foreground sm:text-lg/8">
          A free, open-source studio for AI video, image and voice. Run it
          yourself and pay your AI provider for what gets generated.
        </p>

        <div className="flex w-full max-w-md flex-col gap-1.5">
          <p aria-hidden="true" className="flex min-h-12 items-center rounded-[10px] border bg-background/80 px-4 text-left text-base">
            {text}
            {!paused && <span className="ml-0.5 h-5 w-px bg-primary motion-reduce:hidden" />}
          </p>
          <p className="text-left text-xs/4.5 text-muted-foreground">
            An illustration drawn in code, not AI output.
          </p>
          <p className="sr-only">
            Example prompts: {EXAMPLES.map((example) => example.prompt).join(", ")}.
          </p>
        </div>

        <Link href="/video" className={cn(buttonVariants(), "h-12 rounded-[10px] px-7 text-base font-semibold")}>
          Start creating
        </Link>
      </div>

      <Button
        variant="outline"
        size="icon-lg"
        aria-label={paused ? "Play the animation" : "Pause the animation"}
        onClick={() => setPaused(!paused)}
        className="absolute right-4 bottom-2 rounded-full motion-reduce:hidden"
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
      </Button>
    </section>
  )
}
