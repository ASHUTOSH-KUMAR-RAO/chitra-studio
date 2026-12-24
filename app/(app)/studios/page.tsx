import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Photo } from "@/components/landing/photo"
import { ScrollArea } from "@/components/ui/scroll-area"
import { STUDIOS } from "@/lib/studios"

export const metadata: Metadata = { title: "Studios" }

export default function StudiosPage() {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="mx-auto flex w-full max-w-288 flex-col gap-6 px-4 pb-8">
        <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:gap-8 sm:py-8">
          <div className="flex flex-col gap-1.5">
            <h1 className="title-page">Studios</h1>
            <p className="text-sm/5 text-muted-foreground">
              Workspaces built for one job each, so you never start from a blank prompt.
            </p>
          </div>
          <div aria-hidden="true" className="lens-texture lens-fade h-8 sm:h-16 sm:flex-1" />
        </div>

        <section aria-label="All studios">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STUDIOS.map((studio, index) => (
              <li key={studio.slug}>
                <Link
                  href={`/studios/${studio.slug}`}
                  className="group flex h-full flex-col gap-3.5 rounded-[18px] border bg-panel px-2.5 pt-2.5 pb-4 outline-none transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <div className="relative h-65 overflow-clip rounded-xl">
                    <Photo
                      id={studio.photo}
                      // The bottle's cap sits near the top of its photo.
                      {...(studio.slug === "marketing" && { style: { objectPosition: "50% 35%" } })}
                      loading={index === 0 ? "eager" : undefined}
                      sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                      className="transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 px-1.5">
                    <h2 className="text-base/5 font-semibold">{studio.name}</h2>
                    <p className="text-[13px]/4.75 text-muted-foreground">
                      {studio.description}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[13px]/4 font-semibold text-primary">
                      Open {studio.tab}
                      <ArrowRightIcon aria-hidden="true" className="size-3.5" />
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ScrollArea>
  )
}
