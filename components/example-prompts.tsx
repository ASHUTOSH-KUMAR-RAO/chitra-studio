import { ArrowUpLeftIcon } from "lucide-react"

/** An empty panel's starting points. `onPick` fills a form; nothing is generated. */
export function ExamplePrompts({
  title = "Start from an example",
  prompts,
  onPick,
}: {
  title?: string
  prompts: readonly string[]
  onPick: (prompt: string) => void
}) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-col gap-1 text-center">
        <h3 className="text-base/6 font-semibold">{title}</h3>
        <p className="text-[13px]/4.75 text-muted-foreground">It fills the form and generates nothing.</p>
      </div>
      <ul className="flex flex-col gap-2">
        {prompts.map((prompt) => (
          <li key={prompt}>
            <button
              type="button"
              onClick={() => onPick(prompt)}
              className="group flex w-full items-center gap-3 rounded-[12px] border bg-card px-3.5 py-3 text-left text-[13px]/4.75 transition-colors hover:bg-muted"
            >
              <span className="flex-1">{prompt}</span>
              <ArrowUpLeftIcon aria-hidden="true" className="size-4 shrink-0 text-primary" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
