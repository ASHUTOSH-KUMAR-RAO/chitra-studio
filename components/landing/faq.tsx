import { PlusIcon } from "lucide-react"

import { formatUsd, IMAGE_MODELS, SPEECH_MODELS, VIDEO_MODELS } from "@/lib/catalog"

const names = (models: readonly { name: string }[]) => models.map((model) => model.name).join(", ")

const fiveSeconds = (name: string) =>
  formatUsd(5 * VIDEO_MODELS.find((model) => model.name === name)!.usdPerSecond("720p", true))

// Every answer describes what the code does today.
const QUESTIONS: { question: string; answer: string }[] = [
  {
    question: "Is it free?",
    answer: "The app is free and MIT licensed. AI generation is not: it runs on your own AI Gateway key, and Vercel bills you. File storage and hosting are paid by whoever runs the app.",
  },
  {
    question: "What is an API key?",
    answer: "A password-like code from an AI service that lets software use an account and be billed to it. To generate here, you add your own Vercel AI Gateway key in Settings. Without one you can still look around and fill in the forms.",
  },
  {
    question: "Is my key safe?",
    answer: "It is stored encrypted, is not sent back to your browser after you save it, and is not put in job data, logs or error reports. But whoever runs this copy of the app holds the master key, so they can technically read your key. Only add it to a copy run by someone you trust, give the key a budget and an expiry date, and delete it on Vercel if you are in doubt.",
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
    answer: "Yes. You need Node.js 22.12 or later and Docker for the database. Generation also needs a private bucket and a Trigger.dev project, and each user adds their own AI Gateway key. The project is in active development and not ready for production.",
  },
]

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="grid gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-12">
      <h2 id="faq-title" data-reveal className="font-display text-4xl/[1.2] lg:sticky lg:top-12 lg:self-start lg:text-5xl/[1.2]">
        Questions
      </h2>
      <div data-reveal className="border-t">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group border-b">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg/7 font-semibold [&::-webkit-details-marker]:hidden">
              {question}
              <PlusIcon aria-hidden="true" className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45" />
            </summary>
            <p className="max-w-[68ch] pb-6 text-base/7 text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
