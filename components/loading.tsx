import { Spinner } from "@/components/ui/spinner"

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <p className="flex flex-1 items-center justify-center gap-2 py-10 text-[13px] text-muted-foreground">
      <Spinner />
      {label}
    </p>
  )
}
