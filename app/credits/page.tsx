import type { Metadata } from "next"

import { Link } from "@/components/landing/link"
import { CREDITS } from "@/lib/media"

export const metadata: Metadata = { title: "Media credits" }

export default function CreditsPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-12 sm:px-6">
      <Link href="/" className="self-start rounded-sm text-sm underline underline-offset-4">
        Back to Chitra Studio
      </Link>
      <h1 className="title-page">Media credits</h1>
      <p className="max-w-[68ch] text-muted-foreground">
        The photos and clips on the landing page, the sign-in screens and the Image examples are stock media, not AI output. The MIT licence
        covers the app&apos;s code and does not cover this media. Each item stays under the licence
        of its source:{" "}
        <a href="https://unsplash.com/license" className="underline underline-offset-4">Unsplash License</a>,{" "}
        <a href="https://www.pexels.com/license/" className="underline underline-offset-4">Pexels License</a>.
      </p>
      <ul className="flex flex-col border-t">
        {CREDITS.map((item) => (
          <li key={item.place} className="flex flex-col gap-1 border-b py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <span className="font-semibold">{item.place}</span>
            <span className="text-sm text-muted-foreground sm:text-right">
              {item.creator} · {item.licence}
              {item.page && (
                <>
                  {" · "}
                  <a href={item.page} aria-label={`Source page: ${item.place}`} className="rounded-sm underline underline-offset-4 hover:text-foreground">
                    Source
                  </a>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </main>
  )
}
