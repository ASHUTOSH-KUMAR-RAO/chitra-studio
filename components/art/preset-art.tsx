import type { PresetSlug } from "@/lib/presets"
import { cn } from "@/lib/utils"

// Each preset is a diagram of its camera move: grey is the scene, orange what moves.
// Portrait cards crop the sides, so the drawing stays within x 30..170.

const GREY = "#6f6f6f"
const DIM = "#3a3a3a"
const LIGHT = "#d6d6d6"
const ACCENT = "#f09a66"

/** A standing figure, the subject most moves are about. */
function Subject({ x = 100, y = 90, s = 1, fill = LIGHT }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <circle cy="-20" r="9" />
      <path d="M-15 22c0-20 5-30 15-30s15 10 15 30z" />
    </g>
  )
}

function Arrow({ d, head }: { d: string; head: string }) {
  return (
    <g stroke={ACCENT} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      <path d={head} />
    </g>
  )
}

const ART: Record<PresetSlug, React.ReactNode> = {
  general: (
    <>
      <path d="M52 52v-14h16M132 38h16v14M148 118v14h-16M68 132H52v-14" stroke={ACCENT} strokeWidth="3.5" fill="none" />
      <Subject />
    </>
  ),
  "dolly-zoom": (
    <>
      <path d="M0 0 78 68M200 0l-78 68M0 180l78-68M200 180l-78-68" stroke={GREY} strokeWidth="2" />
      <path d="M78 68h44v44H78zM52 46h96v88H52zM24 22h152v136H24z" stroke={DIM} strokeWidth="2" fill="none" />
      <Subject />
      <Arrow d="M36 90h24" head="M52 82l8 8-8 8" />
      <Arrow d="M164 90h-24" head="M148 82l-8 8 8 8" />
    </>
  ),
  "crash-zoom": (
    <>
      <path d="M20 20l52 46M180 20l-52 46M20 162l52-46M180 162l-52-46M100 8v40M100 134v40M20 90h44M180 90h-44" stroke={ACCENT} strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="90" r="34" fill={DIM} />
      <circle cx="100" cy="86" r="18" fill={LIGHT} />
      <circle cx="93" cy="83" r="2.5" fill={DIM} />
      <circle cx="107" cy="83" r="2.5" fill={DIM} />
    </>
  ),
  "fpv-drone": (
    <>
      <path d="M0 150l40-46 26 24 34-52 30 44 26-28 44 46v62H0z" fill={DIM} />
      <path d="M36 138c10-34 56-6 62-44s36-20 40-48" stroke={ACCENT} strokeWidth="3.5" strokeDasharray="9 7" fill="none" />
      <g transform="translate(140 42) rotate(-18)" stroke={LIGHT} strokeWidth="3.5" fill="none">
        <path d="M-18-10l36 20M-18 10l36-20" />
        <circle cx="-18" cy="-10" r="7" />
        <circle cx="18" cy="10" r="7" />
        <circle cx="-18" cy="10" r="7" />
        <circle cx="18" cy="-10" r="7" />
      </g>
    </>
  ),
  "360-orbit": (
    <>
      <ellipse cx="100" cy="100" rx="66" ry="26" stroke={GREY} strokeWidth="2" strokeDasharray="6 6" fill="none" />
      <Subject y={84} s={1.2} />
      <Arrow d="M34 100c0 15 30 26 66 26s66-11 66-26" head="M154 104l12-7 4 13" />
      <rect x="86" y="118" width="24" height="16" rx="3" fill={ACCENT} />
    </>
  ),
  "bullet-time": (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d="M-7-6h14v12H-7zM7-3l7-4v14l-7-4z" fill={i === 1 ? ACCENT : GREY} transform={`translate(${100 + 64 * Math.cos((i * Math.PI) / 4)} ${90 + 64 * Math.sin((i * Math.PI) / 4)}) rotate(${i * 45 + 180})`} />
      ))}
      <path d="M100 56l20 30-14 8 16 30-30-26 14-9-18-18z" fill={LIGHT} />
      <circle cx="74" cy="76" r="4" fill={LIGHT} />
      <circle cx="128" cy="68" r="3" fill={LIGHT} />
      <circle cx="80" cy="110" r="2.5" fill={LIGHT} />
    </>
  ),
  handheld: (
    <>
      <rect x="48" y="44" width="96" height="88" rx="6" stroke={GREY} strokeWidth="2" fill="none" transform="rotate(-7 100 90)" />
      <rect x="56" y="48" width="96" height="88" rx="6" stroke={DIM} strokeWidth="2" fill="none" transform="rotate(6 100 90)" />
      <rect x="52" y="46" width="96" height="88" rx="6" stroke={LIGHT} strokeWidth="3" fill="none" />
      <Subject />
      <path d="M36 68l-6 8 8 8-8 8 6 8M164 68l6 8-8 8 8 8-6 8" stroke={ACCENT} strokeWidth="3.5" fill="none" strokeLinejoin="round" />
    </>
  ),
  "whip-pan": (
    <>
      {[34, 52, 70, 110, 128, 146].map((y, i) => (
        <path key={y} d={`M${10 + (i % 3) * 14} ${y}h${96 + (i % 2) * 40}`} stroke={i % 2 ? GREY : DIM} strokeWidth="7" strokeLinecap="round" />
      ))}
      <Subject x={138} />
      <Arrow d="M38 90h66" head="M90 76l16 14-16 14" />
    </>
  ),
  "low-angle": (
    <>
      <path d="M58 140 84 30h32l26 110z" fill={DIM} />
      <path d="M92 52h16M88 76h24M83 102h34" stroke={GREY} strokeWidth="4" />
      <path d="M20 140h160" stroke={LIGHT} strokeWidth="3" />
      <rect x="38" y="122" width="24" height="16" rx="3" fill={ACCENT} />
      <Arrow d="M56 116 80 72" head="M68 76l13-6 1 15" />
    </>
  ),
  timelapse: (
    <>
      <path d="M36 122a64 64 0 0 1 128 0" stroke={GREY} strokeWidth="2" strokeDasharray="5 6" fill="none" />
      {[
        [39, 101, 5],
        [57, 74, 7],
        [87, 59, 9],
        [122, 63, 11],
      ].map(([x, y, r], i) => (
        <circle key={x} cx={x} cy={y} r={r} fill={ACCENT} opacity={0.35 + i * 0.2} />
      ))}
      <path d="M0 122h200v58H0z" fill={DIM} />
      <path d="M70 122V98l16-12 16 12v24z" fill={LIGHT} />
      <path d="M46 136h108M66 148h68" stroke={GREY} strokeWidth="3" />
    </>
  ),
  macro: (
    <>
      <circle cx="44" cy="44" r="18" fill={DIM} />
      <circle cx="166" cy="126" r="26" fill={DIM} />
      <circle cx="152" cy="40" r="9" fill={DIM} />
      <circle cx="100" cy="88" r="52" stroke={LIGHT} strokeWidth="5" fill={DIM} />
      <circle cx="100" cy="88" r="34" stroke={GREY} strokeWidth="2" fill="none" />
      <path d="M100 66c14 14 18 24 0 44-18-20-14-30 0-44z" fill={ACCENT} />
      <path d="M136 126l26 26" stroke={LIGHT} strokeWidth="9" strokeLinecap="round" />
    </>
  ),
  tracking: (
    <>
      <path d="M0 98h200M0 134h200M0 146h200" stroke={DIM} strokeWidth="3" />
      <Subject x={124} y={72} />
      <Arrow d="M48 62h38" head="M76 54l10 8-10 8" />
      <rect x="52" y="112" width="34" height="22" rx="3" fill={ACCENT} />
      <Arrow d="M98 123h50" head="M138 115l10 8-10 8" />
      <circle cx="60" cy="140" r="6" fill={LIGHT} />
      <circle cx="80" cy="140" r="6" fill={LIGHT} />
    </>
  ),
}

const MODE_ART = {
  // Two different figures on the same path: the motion stays, the cast changes.
  motion: (
    <g transform="translate(15 2) scale(.85)">
      <path d="M30 120c30-50 100-50 140-10" stroke={GREY} strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
      <Subject x={58} y={82} fill={GREY} />
      <rect x="126" y="50" width="30" height="42" rx="6" fill={ACCENT} />
      <Arrow d="M84 62c10-10 20-10 32-2" head="M106 58l11 3-4-12" />
    </g>
  ),
  // One object lifted out of a frame and another put in.
  swap: (
    <g transform="translate(15 2) scale(.85)">
      <circle cx="68" cy="80" r="26" fill={GREY} />
      <rect x="112" y="54" width="52" height="52" rx="8" fill={ACCENT} />
      <Arrow d="M72 42c20-16 40-16 58-2" head="M119 37l12 4 1-13" />
      <Arrow d="M128 118c-20 16-40 16-58 2" head="M81 123l-12-4-1 13" />
    </g>
  ),
}

function Art({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 200 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn("bg-media-raised", className)}
    >
      {children}
    </svg>
  )
}

export function PresetArt({ slug, className }: { slug: PresetSlug; className?: string }) {
  return <Art className={className}>{ART[slug]}</Art>
}

export function ModeArt({ mode, className }: { mode: keyof typeof MODE_ART; className?: string }) {
  return <Art className={className}>{MODE_ART[mode]}</Art>
}
