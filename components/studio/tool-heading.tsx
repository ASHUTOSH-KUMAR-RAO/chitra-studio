/** The title above a tool's controls. */
export function ToolHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex shrink-0 border-b">
      <h1 className="title-tool pb-1">{children}</h1>
    </div>
  )
}

/** The same, for the panel's toolbar. */
export function PanelTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="flex h-9 items-center rounded-md bg-secondary px-3 text-[13px] font-semibold">{children}</h2>
}
