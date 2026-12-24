import { formatUsd, IMAGE_MODELS, SPEECH_MODELS, VIDEO_MODELS } from "@/lib/catalog"

const SCRIPT_CHARS = 500

const GROUPS = [
  {
    type: "Video",
    example: "5 seconds at 720p, with sound",
    models: VIDEO_MODELS.map((model) => ({ ...model, cost: 5 * model.usdPerSecond("720p", true) })),
  },
  {
    type: "Image",
    example: "One image",
    models: IMAGE_MODELS.map((model) => ({ ...model, cost: model.usdPerImage })),
  },
  {
    type: "Voice",
    example: `A ${SCRIPT_CHARS} character script`,
    models: SPEECH_MODELS.map((model) => ({ ...model, vendor: "ElevenLabs", cost: SCRIPT_CHARS * model.usdPerChar })),
  },
]

/** Every model in the catalog, by what it makes, with one worked price. */
export function Models() {
  return (
    <section aria-labelledby="models-title" className="flex flex-col gap-8 px-4 py-16 sm:px-6 lg:px-12">
      <div data-reveal className="flex flex-col gap-2">
        <h2 id="models-title" className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
          Models
        </h2>
        <p className="max-w-[60ch] text-muted-foreground">
          Estimates at provider list prices, through Vercel AI Gateway on your own key. The estimate is not a bill.
        </p>
      </div>

      <div className="flex flex-col">
        {GROUPS.map((group) => (
          <div key={group.type} data-reveal className="grid gap-4 border-t py-6 lg:grid-cols-[1fr_3fr] lg:gap-8">
            <div>
              <h3 className="font-display text-3xl/10">{group.type}</h3>
              <p className="text-sm text-muted-foreground">Price for: {group.example.toLowerCase()}</p>
            </div>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {group.models.map((model) => (
                <li key={model.id} className="flex items-start justify-between gap-4">
                  <span className="flex flex-col">
                    <span className="font-semibold">
                      {model.name} <span className="text-sm font-normal text-muted-foreground">{model.vendor}</span>
                    </span>
                    <span className="text-sm/6 text-muted-foreground">{model.description}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-primary">{formatUsd(model.cost)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
