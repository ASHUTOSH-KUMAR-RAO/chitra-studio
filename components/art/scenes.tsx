// Code-drawn placeholder footage. Every scene is 400 by 400 with its subject in
// the middle, so a round, tall or wide crop still shows it. Classes beginning
// `scene-` move, and stop under `[data-paused]`.

import { useId } from "react"

import { cn } from "@/lib/utils"

/** Dusk sky, sun and sea. */
export function DuskBack() {
  const id = useId()
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.54" stopColor="#10333d" />
        <stop offset="0.98" stopColor="#f09a66" />
      </linearGradient>
      <path d="M-200-200h800v460h-800z" fill={`url(#${id})`} />
      <circle cx="262" cy="222" r="30" fill="#ffe0b0" />
      <path d="M-200 250h800v350h-800z" fill="#14333a" />
      <g className="scene-drift" stroke="#f0b98a" strokeWidth="3" strokeLinecap="round" opacity="0.7">
        <path d="M236 262h52M246 276h34M224 292h40M262 310h46M96 304h30M300 284h26" />
      </g>
    </>
  )
}

/** The lighthouse on its rock. */
export function DuskTower() {
  return (
    <>
      <path className="scene-beam" d="M175 166 40 118v70zM175 166l150-40v62z" fill="#ffe9c4" opacity="0.22" />
      <path d="M104 300c14-22 40-30 72-28s50 12 66 28z" fill="#0a1a1d" />
      <path d="M157 280l7-102h22l7 102z" fill="#e8e2d6" />
      <path d="M161 224h28l2 22h-32z" fill="#b4533a" />
      <path d="M160 178h30v-6h-30z" fill="#0a1a1d" />
      <path d="M165 172v-18h20v18z" fill="#ffe9c4" />
      <path d="M162 154l13-14 13 14z" fill="#b4533a" />
    </>
  )
}

function Lighthouse() {
  return (
    <>
      <DuskBack />
      <DuskTower />
    </>
  )
}

function City() {
  const id = useId()
  const towers = [
    [20, 150, 54], [82, 108, 48], [138, 176, 40], [184, 122, 56], [248, 160, 44], [298, 96, 50], [354, 172, 46],
  ]
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1620" />
        <stop offset="0.7" stopColor="#3d5a64" />
      </linearGradient>
      <path d="M0 0h400v400H0z" fill={`url(#${id})`} />
      {towers.map(([x, y, w], i) => (
        <g key={x}>
          <path d={`M${x} ${y}h${w}V272h-${w}z`} fill={i % 2 ? "#0e1b22" : "#15262e"} />
          {[14, 34, 54, 74, 94].map((dy, row) =>
            [8, 24].map((dx) =>
              (i + row + dx) % 3 && y + dy < 250 ? (
                <path key={`${dy}-${dx}`} d={`M${x + dx} ${y + dy}h9v9h-9z`} fill="#f4c27d" opacity={0.85} />
              ) : null
            )
          )}
        </g>
      ))}
      <path d="M0 272h400v128H0z" fill="#0a1318" />
      <g className="scene-drift" stroke="#f4c27d" strokeWidth="6" strokeLinecap="round" opacity="0.45">
        <path d="M44 290v34M108 286v52M212 292v40M322 284v58M268 296v22M160 300v20" />
      </g>
      {/* Someone crossing under an umbrella. */}
      <path d="M150 262a34 26 0 0 1 68 0z" fill="#f09a66" />
      <path d="M184 262v34M172 318l10-24h10l8 24" stroke="#05090c" strokeWidth="9" strokeLinecap="round" fill="none" />
      <g className="scene-rain" stroke="#cfe0e6" strokeWidth="1.6" opacity="0.5">
        {Array.from({ length: 70 }, (_, i) => (
          <path key={i} d={`M${(i * 67) % 420} ${((i * 131) % 440) - 40}l-6 20`} />
        ))}
      </g>
    </>
  )
}

function Forest() {
  const id = useId()
  const rows = [
    { y: 250, h: 70, fill: "#7f9a92", step: 34, className: "" },
    { y: 292, h: 100, fill: "#3f665f", step: 46, className: "scene-drift" },
    { y: 350, h: 140, fill: "#15322f", step: 62, className: "" },
  ]
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.15" stopColor="#9fc0c2" />
        <stop offset="0.6" stopColor="#ffd9ad" />
      </linearGradient>
      <path d="M0 0h400v400H0z" fill={`url(#${id})`} />
      <circle cx="212" cy="188" r="36" fill="#fff0cf" />
      {rows.map((row, at) => (
        <g key={row.y}>
          <g fill={row.fill}>
            {Array.from({ length: Math.ceil(440 / row.step) }, (_, i) => {
              const x = i * row.step + at * 13 - 20
              const h = row.h * (0.75 + ((i * 7) % 5) / 14)
              return <path key={x} d={`M${x} ${row.y - h}l${row.step * 0.55} ${h}h-${row.step * 1.1}z`} />
            })}
            <path d={`M-40 ${row.y - 2}h480V400h-480z`} />
          </g>
          {at < 2 && (
            <path className={cn("scene-drift", at && "[animation-delay:-4s]")} d={`M-60 ${row.y - 14}q130-16 260 0t260 0v26h-520z`} fill="#fbe9d2" opacity="0.45" />
          )}
        </g>
      ))}
      <path d="M150 140q8-8 16 0 8-8 16 0M196 122q6-6 12 0 6-6 12 0" stroke="#15322f" strokeWidth="2.5" fill="none" />
    </>
  )
}

export const EXAMPLES = [
  { id: "lighthouse", prompt: "A lighthouse at dusk", Scene: Lighthouse },
  { id: "city", prompt: "A city in the rain", Scene: City },
  { id: "forest", prompt: "A forest at dawn", Scene: Forest },
] as const

export function SceneArt({ index, className }: { index: number; className?: string }) {
  const { Scene } = EXAMPLES[index]
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <Scene />
    </svg>
  )
}

/** All three, stacked in a positioned parent, cross-fading to the one shown. */
export function SceneStack({ index, className }: { index: number; className?: string }) {
  return (
    <>
      {EXAMPLES.map((example, at) => (
        <SceneArt
          key={example.id}
          index={at}
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-700",
            // Hidden ones are neither painted nor moving.
            at !== index && "invisible opacity-0 transition-[opacity,visibility] [&_*]:![animation-play-state:paused]",
            className
          )}
        />
      ))}
    </>
  )
}
