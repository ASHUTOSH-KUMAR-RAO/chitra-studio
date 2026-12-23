// A voice as a picture: one waveform on the media surface.

const BARS = [18, 34, 62, 40, 88, 130, 96, 54, 110, 150, 104, 70, 46, 92, 120, 76, 38, 58, 30, 16]

export function VoiceArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <path d="M0 0h400v225H0z" fill="#171717" />
      {BARS.map((height, i) => (
        <rect key={i} x={45 + i * 16} y={(225 - height) / 2} width="8" height={height} rx="4" fill={i < 11 ? "#f09a66" : "#6a6a6a"} />
      ))}
    </svg>
  )
}
