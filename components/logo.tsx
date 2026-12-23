import { Mark } from "@/components/brand/mark"
import { cn } from "@/lib/utils"

/** Mark and wordmark. The wordmark is Yatra One, so it never drops below 24px. */
export function Logo({ className, intro }: { className?: string; intro?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <Mark intro={intro} className="size-9 shrink-0" />
      <span className="font-display text-2xl/8 whitespace-nowrap">Chitra Studio</span>
    </span>
  )
}
