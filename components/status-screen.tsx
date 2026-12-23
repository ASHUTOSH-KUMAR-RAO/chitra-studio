import { LensLines } from "@/components/landing/lens-lines"

/** A whole-screen message: not found, or something broke. */
export function StatusScreen({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 py-10 text-center">
      <LensLines still className="mask-radial-from-40% mask-radial-to-72% h-36 w-full max-w-md shrink-0" />
      <div className="flex max-w-md flex-col items-center gap-2">
        <h1 className="font-display text-3xl/[1.3] sm:text-4xl/[1.3]">{title}</h1>
        <p className="text-sm/5.5 text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </div>
  )
}
