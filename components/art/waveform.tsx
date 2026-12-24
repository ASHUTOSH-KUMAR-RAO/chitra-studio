// Still waveforms in the lens-line style: thin lines in palette colours. Decorative only.

/** One seven-bar shape per voice: audio voices first, then lipsync voices. */
const SHAPES = [
  [3, 6, 10, 16, 10, 6, 3],
  [16, 12, 9, 6, 9, 12, 16],
  [3, 14, 4, 16, 4, 14, 3],
  [16, 16, 4, 4, 4, 16, 16],
  [4, 7, 9, 12, 14, 16, 18],
  [18, 16, 14, 12, 9, 7, 4],
  [8, 18, 8, 3, 8, 18, 8],
  [12, 5, 12, 5, 12, 5, 12],
  [3, 3, 8, 18, 8, 3, 3],
  [6, 12, 16, 12, 4, 8, 4],
  [4, 8, 4, 12, 16, 12, 6],
  [14, 4, 8, 18, 8, 4, 14],
  [5, 16, 16, 8, 3, 3, 3],
]

export function VoiceMark({ shape, className }: { shape: number; className?: string }) {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className={className}>
      {SHAPES[shape % SHAPES.length].map((height, i) => (
        <path key={i} d={`M${3 + i * 4} ${10 - height / 2}v${height}`} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  )
}

/** Five lines that part wherever the text would be spoken, one bulge per word. */
export function ScriptWave({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ")
  const total = text.length
  let x = 0
  const bulges = words.map((word) => {
    const width = (400 * (word.length + 1)) / (total + 1)
    const height = 8 + ((word.length * 7 + word.charCodeAt(0)) % 17)
    const bulge = { from: x, width, height }
    x += width
    return bulge
  })
  const line = (lift: number) =>
    "M0 30" +
    bulges
      .map(({ from, width, height }) => {
        const y = 30 + lift * height
        return `C${from + width * 0.3} 30 ${from + width * 0.3} ${y} ${from + width / 2} ${y}S${from + width * 0.7} 30 ${from + width} 30`
      })
      .join("")

  return (
    <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" className={className}>
      {[-1, -0.5, 0, 0.5, 1].map((lift) => (
        <path key={lift} d={line(lift)} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}
