/** The tab-like title above a tool's controls, matching the Video screen's tabs. */
export function ToolHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex shrink-0 border-b">
      <h1 className="flex h-9 items-center border-b-2 border-primary text-sm font-semibold">{children}</h1>
    </div>
  )
}

/** The same, for the panel's toolbar. */
export function PanelTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="flex h-9 items-center rounded-md bg-secondary px-3 text-[13px] font-semibold">{children}</h2>
}
