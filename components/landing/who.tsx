import { Photo, StockNote } from "@/components/landing/photo"

const PEOPLE = [
  {
    photo: "who-creators" as const,
    title: "Creators",
    example: "Turn “A lighthouse at dusk” into a short clip with a dolly zoom, then add a voiceover from your script.",
  },
  {
    photo: "who-businesses" as const,
    title: "Small businesses",
    example: "A florist uploads photos of a bouquet to Marketing Studio and makes a short product video.",
  },
  {
    photo: "who-developers" as const,
    title: "Developers",
    example: "Clone the repository, run it yourself and change it. Models and prices are listed in lib/catalog.ts.",
  },
]

export function Who() {
  return (
    <section aria-labelledby="who-title" className="flex flex-col gap-8 px-4 py-16 sm:px-6 lg:px-12">
      <div data-reveal="left" className="flex flex-col gap-2">
        <h2 id="who-title" className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
          Who it is for
        </h2>
        <StockNote />
      </div>
      <ul className="grid gap-8 md:grid-cols-3 md:gap-6">
        {PEOPLE.map((person, at) => (
          <li key={person.title} data-reveal style={{ "--late": at * 8 } as React.CSSProperties} className="flex flex-col gap-3">
            <span className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-media">
              <Photo id={person.photo} sizes="(min-width: 768px) 33vw, 100vw" />
            </span>
            <h3 className="text-xl/7 font-semibold">{person.title}</h3>
            <p className="text-base/7 text-muted-foreground">{person.example}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
