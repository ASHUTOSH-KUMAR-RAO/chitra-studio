import { cn } from "@/lib/utils"

export const EYE_PATH =
  "M4 26H14C20 26 22 13 32 13S44 26 50 26H60M4 38H14C20 38 22 51 32 51S44 38 50 38H60"
/** The same commands with the bends flattened, so one can turn into the other. */
const LINES_PATH =
  "M4 26H14C20 26 22 26 32 26S44 26 50 26H60M4 38H14C20 38 22 38 32 38S44 38 50 38H60"

type MarkProps = {
  className?: string
  /** Lines open into the eye once, when the page loads. */
  intro?: boolean
  /** The slow blink shown while something is generating. */
  blink?: boolean
}

/** Two lines that open around a dot like an eye, and close again. */
export function Mark({ className, intro = false, blink = false }: MarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("text-primary", className)}
    >
      <g className={cn(blink && "blink")}>
        <path d={EYE_PATH} className={cn(intro && "motion-safe:hidden")} />
        {intro && (
          <path d={LINES_PATH} className="motion-reduce:hidden">
            <animate
              attributeName="d"
              from={LINES_PATH}
              to={EYE_PATH}
              begin="0.2s"
              dur="0.9s"
              fill="freeze"
              calcMode="spline"
              keyTimes="0;1"
              keySplines="0.22 1 0.36 1"
            />
          </path>
        )}
        <circle cx="32" cy="32" r="7.5" fill="currentColor" stroke="none" />
      </g>
    </svg>
  )
}
