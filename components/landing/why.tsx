const ROWS = [
  ["App subscription", "None. The app is free.", "Usually monthly or yearly"],
  ["Source code", "Open source, MIT licence", "Usually closed"],
  ["Where it runs", "Self-hosted: your machine or server", "The vendor’s servers"],
  ["Cost before you generate", "Estimated cost shown first", "Varies by tool"],
]

export function Why() {
  return (
    <section aria-labelledby="why-title" className="flex flex-col gap-8 px-4 py-16 sm:px-6 lg:px-12">
      <h2 id="why-title" data-reveal className="font-display text-4xl/[1.2] lg:text-5xl/[1.2]">
        Why Chitra Studio
      </h2>
      <div data-reveal className="flex flex-col gap-4">
        <table className="w-full table-fixed border-collapse text-left text-sm/6 sm:text-base/7">
          <thead>
            <tr className="border-b align-bottom">
              <td />
              <th scope="col" className="py-3 pr-3 font-semibold text-primary">Chitra Studio</th>
              <th scope="col" className="py-3 font-semibold">A typical paid tool</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([point, ours, theirs]) => (
              <tr key={point} className="border-b align-top">
                <th scope="row" className="py-4 pr-3 font-semibold">{point}</th>
                <td className="py-4 pr-3">{ours}</td>
                <td className="py-4 text-muted-foreground">{theirs}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm/6 text-muted-foreground">
          AI generation is not free in either case. With Chitra Studio you use your own key, and Vercel bills you for what you generate.
        </p>
      </div>
    </section>
  )
}
