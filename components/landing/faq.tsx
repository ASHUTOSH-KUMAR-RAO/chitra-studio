import { PlusIcon } from "lucide-react"

import { formatUsd, IMAGE_MODELS, SPEECH_MODELS, VIDEO_MODELS } from "@/lib/catalog"

const names = (models: readonly { name: string }[]) => models.map((model) => model.name).join(", ")

const fiveSeconds = (name: string) =>
  formatUsd(5 * VIDEO_MODELS.find((model) => model.name === name)!.usdPerSecond("720p", true))

// Every answer describes what the code does today.
const QUESTIONS: { question: string; answer: string; draft?: boolean }[] = [
  {
    question: "Is it free?",
    answer: "The app is free and MIT licensed. AI generation, file storage and hosting are not: the providers bill whoever runs the app.",
  },
  {
    question: "What is an API key?",
    answer: "A password-like code from an AI service that lets software use an account and be billed to it. Today the key belongs to whoever runs the app. Adding your own key is planned and does not work yet.",
    draft: true,
  },
  {
    question: "Is my key safe?",
    answer: "Today the app never asks for your key. The AI Gateway key is a server setting and is not sent to the browser. How your own keys will be stored is not built yet.",
    draft: true,
  },
  {
    question: "What does a video cost?",
    answer: `It depends on the model, length and resolution, and the app shows an estimate before you generate. A 5-second 720p clip is about ${fiveSeconds("Wan 3.0")} on Wan 3.0 and ${fiveSeconds("Seedance 2.5")} on Seedance 2.5, at provider list prices. The estimate is not a bill.`,
  },
  {
    question: "Which models work?",
    answer: `Video: ${names(VIDEO_MODELS)}. Images: ${names(IMAGE_MODELS)}. Voice: ${names(SPEECH_MODELS)}. All run through Vercel AI Gateway.`,
  },
  {
    question: "Can I use results commercially?",
    answer: "The MIT licence covers the app's code, not what a model produces. Check the terms of the model's provider before you use a result commercially.",
  },
  {
    question: "Where are my files stored?",
    answer: "In a private S3-compatible bucket set up by whoever runs the app. You see only your own files. Reference uploads are deleted about a day after upload. Results stay until you remove them.",
  },
  {
    question: "Can I self-host it?",
    answer: "Yes. You need Node.js 22.12 or later and Docker for the database. Generation also needs a private bucket, a Trigger.dev project and an AI Gateway key. The project is in active development and not ready for production.",
  },
]

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="grid gap-10 px-4 py-28 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-12">
      <h2 id="faq-title" className="font-display text-4xl/[1.2] lg:sticky lg:top-12 lg:self-start lg:text-5xl/[1.2]">
        Questions
      </h2>
      <div className="border-t">
        {QUESTIONS.map(({ question, answer, draft }) => (
          <details key={question} className="group border-b">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg/7 font-semibold [&::-webkit-details-marker]:hidden">
              <span>
                {question}
                {draft && (
                  <span className="ml-3 rounded-md border px-2 py-0.5 align-middle text-xs font-medium text-muted-foreground">
                    Draft answer
                  </span>
                )}
              </span>
              <PlusIcon aria-hidden="true" className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45" />
            </summary>
            <p className="max-w-[68ch] pb-6 text-base/7 text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
