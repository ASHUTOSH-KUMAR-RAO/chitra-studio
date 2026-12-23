import { DuskBack, DuskTower } from "@/components/art/scenes"
import type { PresetSlug } from "@/lib/presets"
import { cn } from "@/lib/utils"

// The same dusk, as each camera move would see it. Orange marks the camera.
// Portrait cards crop the sides, so what matters stays within x 100..300.

const ACCENT = "#f09a66"

/** Looks at the point (x, y) of the scene, zoomed by `s` and rolled by `r`. */
function Look({ s = 1, x = 200, y = 204, r = 0, children }: { s?: number; x?: number; y?: number; r?: number; children?: React.ReactNode }) {
  return (
    <g transform={`translate(200 204) rotate(${r}) scale(${s}) translate(${-x} ${-y})`}>
      {children ?? (
        <>
          <DuskBack />
          <DuskTower />
        </>
      )}
    </g>
  )
}

function Mark({ d, width = 6, dash }: { d: string; width?: number; dash?: string }) {
  // A dark edge keeps the orange readable against the orange of the horizon.
  const line = { d, fill: "none", strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: dash } as const
  return (
    <>
      <path {...line} stroke="#08181c" strokeWidth={width + 6} />
      <path {...line} stroke={ACCENT} strokeWidth={width} />
    </>
  )
}

const ART: Record<PresetSlug, React.ReactNode> = {
  general: (
    <>
      <Look />
      <Mark d="M108 122V94h28M264 94h28v28M292 270v28h-28M136 298h-28v-28" />
    </>
  ),
  // The sea and sun swell behind a tower that holds its size.
  "dolly-zoom": (
    <>
      <Look s={2.3} x={240} y={236}>
        <DuskBack />
      </Look>
      <Look>
        <DuskTower />
      </Look>
      <Mark d="M104 100l40 40M144 116v24h-24M296 100l-40 40M256 116v24h24M104 292l40-40M144 276v-24h-24M296 292l-40-40M256 276v-24h24" />
    </>
  ),
  "crash-zoom": (
    <>
      <Look s={4.2} x={175} y={163} />
      <Mark width={9} d="M100 88l52 52M300 88l-52 52M100 308l52-52M300 308l-52-52M200 66v48M104 200h40M296 200h-40" />
    </>
  ),
  // Banked and high, on a flight path past the lamp.
  "fpv-drone": (
    <>
      <Look s={1.25} y={196} r={-24} />
      <Mark d="M100 306c60-10 26-92 92-116s40-62 92-82" dash="14 12" />
      <path d="M284 108l-30 2 20 24z" fill={ACCENT} />
    </>
  ),
  "360-orbit": (
    <>
      <Look s={1.15} />
      <Mark width={8} d="M196 240c-56 0-96-14-96-32s42-34 100-34 100 16 100 34c0 14-26 26-64 30" />
      <path d="M212 240l30-20 5 30z" fill={ACCENT} stroke="#08181c" strokeWidth="3" />
    </>
  ),
  // Spray hangs in mid-air while camera positions circle it.
  "bullet-time": (
    <>
      <Look s={1.2} />
      <g fill="#eaf6f8">
        {[[124, 276, 9], [142, 244, 5], [113, 220, 4], [220, 270, 11], [244, 240, 6], [262, 206, 4], [210, 224, 3], [156, 206, 3], [276, 262, 7], [132, 188, 2]].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      {[200, 235, 270, 305, 340].map((a) => (
        <path key={a} d="M-9-7h16v14H-9zM7-3l8-5v16l-8-5z" fill={ACCENT} transform={`translate(${200 + 100 * Math.cos((a * Math.PI) / 180)} ${220 + 124 * Math.sin((a * Math.PI) / 180)}) rotate(${a + 180})`} />
      ))}
    </>
  ),
  // A tilted, doubled frame in a viewfinder.
  handheld: (
    <>
      <Look s={1.2} r={7} />
      <g opacity="0.4">
        <Look s={1.2} x={186} y={212} r={-3}>
          <DuskTower />
        </Look>
      </g>
      <circle cx="116" cy="92" r="9" fill="#ff5d4d" />
      <Mark width={5} d="M108 140l-10 12 12 12-12 12 10 12M292 140l10 12-12 12 12 12-10 12" />
    </>
  ),
  "whip-pan": (
    <>
      <Look>
        <DuskBack />
      </Look>
      {[-84, -56, -28, 0].map((dx, i) => (
        <g key={dx} opacity={[0.15, 0.25, 0.45, 1][i]} transform={`translate(${60 + dx} 0)`}>
          <DuskTower />
        </g>
      ))}
      <g stroke="#ffe9c4" strokeWidth="5" opacity="0.65" strokeLinecap="round">
        <path d="M60 118h210M110 142h230M40 196h150M80 262h200M140 292h190M50 322h170" />
      </g>
      <Mark width={9} d="M108 92h120M204 70l26 22-26 22" />
    </>
  ),
  // From the foot of the rock, the tower looms.
  "low-angle": (
    <>
      <Look s={1.3} y={120}>
        <DuskBack />
      </Look>
      <path d="M150 340 180 108h40l30 232z" fill="#e8e2d6" />
      <path d="M169 196h62l5 40h-72z" fill="#b4533a" />
      <path d="M174 108h52V94h-52z" fill="#0a1a1d" />
      <path d="M182 94V62h36v32z" fill="#ffe9c4" />
      <path d="M176 62l24-22 24 22z" fill="#b4533a" />
      <path d="M40 352c40-60 90-44 130-22s90-42 190 4v60H40z" fill="#0a1a1d" />
      <Mark d="M112 286l34-96M122 204l24-14 6 27" />
    </>
  ),
  // Day runs into night across one frame.
  timelapse: (
    <>
      <Look />
      <path d="M40 40h120v210H40z" fill="#0b1c2c" opacity="0.75" />
      <g fill="#eaf6f8">
        {[[104, 100], [128, 140], [150, 92], [112, 190], [140, 214], [156, 160]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" />
        ))}
      </g>
      {[[152, 112, 9], [190, 92, 12], [234, 100, 15], [272, 132, 18], [292, 180, 21]].map(([x, y, r], i) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#ffe0b0" opacity={0.25 + i * 0.18} />
      ))}
      <Mark d="M112 156C134 70 270 52 308 156" width={4} dash="6 10" />
    </>
  ),
  // One drop up close, the dusk upside down inside it.
  macro: (
    <>
      <g opacity="0.35">
        <Look />
      </g>
      <circle cx="112" cy="110" r="26" fill="#ffe0b0" opacity="0.3" />
      <circle cx="290" cy="270" r="38" fill="#f09a66" opacity="0.25" />
      <svg x="124" y="118" width="156" height="156" viewBox="96 110 200 200">
        <clipPath id="preset-drop">
          <circle cx="196" cy="210" r="96" />
        </clipPath>
        <g clipPath="url(#preset-drop)">
          <g transform="rotate(180 196 210)">
            <DuskBack />
            <DuskTower />
          </g>
        </g>
        <circle cx="196" cy="210" r="97" fill="none" stroke="#eaf6f8" strokeWidth="5" />
        <path d="M132 178a72 72 0 0 1 40-42" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
      </svg>
    </>
  ),
  // The camera keeps pace with a boat; the far shore slides by.
  tracking: (
    <>
      <Look s={1} x={130} />
      <path d="M92 258h96l-18 30h-60z" fill="#e8e2d6" />
      <path d="M140 256v-78l44 70z" fill="#eaf6f8" />
      <g stroke="#cfe0e6" strokeWidth="5" strokeLinecap="round" opacity="0.7">
        <path d="M52 270h30M60 288h38M196 278h30M84 306h70" />
      </g>
      <Mark width={8} d="M112 330h150M240 312l22 18-22 18" />
    </>
  ),
}

function Art({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="40 60 320 288" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={cn("bg-media-raised", className)}>
      {children}
    </svg>
  )
}

export function PresetArt({ slug, className }: { slug: PresetSlug; className?: string }) {
  return <Art className={className}>{ART[slug]}</Art>
}

const MODE_ART = {
  // The same path, a new scene: the motion stays, the cast changes.
  motion: (
    <>
      <svg x="40" y="60" width="160" height="288" viewBox="95 60 160 288">
        <DuskBack />
        <DuskTower />
      </svg>
      <svg x="200" y="60" width="160" height="288" viewBox="95 60 160 288">
        <path d="M0 0h400v260H0z" fill="#ffd9ad" />
        <path d="M0 250h400v150H0z" fill="#15322f" />
        <path d="M175 120l52 90h-28l40 66h-128l40-66h-28z" fill="#3f665f" />
      </svg>
      <path d="M200 60v288" stroke="#0d0d0d" strokeWidth="6" />
      <Mark d="M84 158q55-46 90 0M244 158q55-46 90 0M160 140l15 19-23 6M320 140l15 19-23 6" />
    </>
  ),
  // One thing in the frame is exchanged for another.
  swap: (
    <>
      <Look />
      <path d="M94 262h72l-14 24h-44z" fill="#e8e2d6" />
      <path d="M128 260v-56l32 50z" fill="#eaf6f8" />
      <circle cx="274" cy="156" r="30" fill="#b4533a" />
      <path d="M262 182l8 26h8l8-26" stroke="#e8e2d6" strokeWidth="3" fill="none" />
      <path d="M266 206h16v14h-16z" fill="#e8e2d6" />
      <Mark d="M122 170c20-60 74-80 116-52M220 98l20 21-27 7M272 250c-14 40-50 50-84 34M205 298l-19-15 22-13" />
    </>
  ),
}

export function ModeArt({ mode, className }: { mode: keyof typeof MODE_ART; className?: string }) {
  return <Art className={className}>{MODE_ART[mode]}</Art>
}
