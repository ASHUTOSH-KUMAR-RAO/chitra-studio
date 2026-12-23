export function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-2 text-base/6 font-semibold">
          {title}
        </h2>
        <p className="text-[13px]/4.75 text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}
