/**
 * Poppins has no tabular figures, so each digit gets the width of "0". For costs
 * and timers, which would otherwise shift as they change.
 */
export function Digits({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {Array.from(children, (char, index) =>
          /\d/.test(char) ? (
            <span key={index} className="inline-block w-[1ch] text-center">
              {char}
            </span>
          ) : (
            char
          )
        )}
      </span>
    </>
  )
}
