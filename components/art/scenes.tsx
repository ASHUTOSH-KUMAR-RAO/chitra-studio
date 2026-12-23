// Code-drawn placeholder footage. Every scene is 400 by 400 with its subject in
// the middle, so a round, tall or wide crop still shows it. Classes beginning
// `scene-` move, and stop under `[data-paused]`.

import { useId } from "react"

import { cn } from "@/lib/utils"

/** A band of repeating swells; it slides one swell and starts again. */
const swell = (y: number, height: number) => `M-240 ${y}${"q20 -5 40 0t40 0".repeat(12)}v${height}h-960z`

type Stop = [offset: number, color: string, opacity?: number]

const stops = (list: Stop[]) =>
  list.map(([offset, color, opacity = 1]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />)

/** A top-to-bottom fade between two heights of the scene. */
function Fade({ id, from, to, list }: { id: string; from: number; to: number; list: Stop[] }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={from} x2="0" y2={to}>
      {stops(list)}
    </linearGradient>
  )
}

/** A soft round light that fades to nothing at its edge. */
function Glow({ id, color, strength = 1 }: { id: string; color: string; strength?: number }) {
  return <radialGradient id={id}>{stops([[0, color, strength], [0.45, color, strength * 0.4], [1, color, 0]])}</radialGradient>
}

/** Dusk sky, sun, far headlands and the sea. */
export function DuskBack() {
  const id = useId()
  return (
    <>
      <Fade id={`${id}sky`} from={-40} to={252} list={[[0, "#0b2230"], [0.4, "#27485a"], [0.68, "#8d6a68"], [0.86, "#e08a62"], [1, "#ffc489"]]} />
      <Fade id={`${id}sea`} from={250} to={420} list={[[0, "#8d6f6a"], [0.12, "#335058"], [0.55, "#123038"], [1, "#06171c"]]} />
      <Fade id={`${id}mist`} from={222} to={272} list={[[0, "#ffd2a8", 0], [0.55, "#ffd2a8", 0.55], [1, "#ffd2a8", 0]]} />
      <Glow id={`${id}sun`} color="#ffd9a0" strength={0.9} />
      <path d="M-200-200h800v452h-800z" fill={`url(#${id}sky)`} />
      <g fill="#e9f5ef">
        {[[52, 74], [96, 40], [150, 92], [236, 52], [330, 80], [368, 34], [18, 120], [300, 24]].map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 3 ? 1 : 1.6} opacity={0.6} />
        ))}
      </g>
      <circle cx="268" cy="226" r="92" fill={`url(#${id}sun)`} />
      <circle cx="268" cy="228" r="25" fill="#ffe7bd" />
      <g className="scene-drift" fill="#f3b08a">
        <path d="M12 150q70-12 150 0-80 8-150 0z" opacity="0.28" />
        <path d="M210 118q90-14 190 0-100 9-190 0z" opacity="0.2" />
        <path d="M150 196q80-9 200 0-120 6-200 0z" opacity="0.4" />
      </g>
      <path d="M-200 252v-34q90 4 150-4t110 14q40 14 92 24z" fill="#7b6672" opacity="0.75" />
      <path d="M-200 252v-18q60-12 112-2t96 20zM600 252v-42q-90 6-150 22t-118 20z" fill="#44505c" />
      <path d="M-200 250h800v350h-800z" fill={`url(#${id}sea)`} />
      <path d="M-200 222h800v50h-800z" fill={`url(#${id}mist)`} />
      <g className="scene-wave">
        <path d={swell(268, 10)} fill="#4a6a72" opacity="0.45" />
      </g>
      <g className="scene-wave [animation-direction:reverse] [animation-duration:9s]">
        <path d={swell(296, 14)} fill="#27505a" opacity="0.55" />
      </g>
      <g className="scene-wave [animation-duration:5s]">
        <path d={swell(336, 22)} fill="#0f2b33" opacity="0.8" />
        <path d={swell(372, 60)} fill="#081e25" />
      </g>
      <g stroke="#ffd39c" strokeWidth="2.6" strokeLinecap="round">
        <path className="scene-drift [animation-duration:4s]" d="M252 258h34M244 272h20m10 0h26M230 292h48M260 318h52" opacity="0.75" />
        <path className="scene-drift [animation-delay:-3s] [animation-duration:5s]" d="M270 265h24M234 283h22m24 0h16M250 305h30M238 344h44" opacity="0.45" />
      </g>
    </>
  )
}

/** The lighthouse on its rock, its beam fading into the air. */
export function DuskTower() {
  const id = useId()
  return (
    <>
      <radialGradient id={`${id}beam`} gradientUnits="userSpaceOnUse" cx="175" cy="163" r="210">
        {stops([[0, "#fff0cc", 0.6], [0.35, "#ffe4b0", 0.22], [1, "#ffe4b0", 0]])}
      </radialGradient>
      <Glow id={`${id}lamp`} color="#ffe9b8" />
      <linearGradient id={`${id}wall`} x1="0" y1="0" x2="1" y2="0">
        {stops([[0, "#8f9aa0"], [0.55, "#e4dcd0"], [1, "#ffd9b4"]])}
      </linearGradient>
      {/* Three wedges, so the sides of the beam are soft as well as its end. */}
      <g className="scene-beam" fill={`url(#${id}beam)`}>
        <path d="M175 163-65 74v178zM175 163l240-89v178z" opacity="0.45" />
        <path d="M175 163-65 104v118zM175 163l240-59v118z" opacity="0.55" />
        <path d="M175 163-65 135v56zM175 163l240-28v56z" opacity="0.8" />
      </g>
      <path d="M86 306c16-20 30-20 46-30 26-6 66-6 84 4 20 8 34 10 50 26z" fill="#152a30" />
      <path d="M186 272c22 2 34 8 30 8 20 8 34 10 50 26h-52z" fill="#3a3f46" />
      <path d="M104 306c14-18 34-22 58-16l20 16z" fill="#081418" />
      <path d="M156 280l8-104h22l8 104z" fill={`url(#${id}wall)`} />
      <path d="M160 226l1.700-22h26.600l1.700 22z" fill="#b4533a" />
      <path d="M157.700 258l1.200-15h32.200l1.200 15z" fill="#b4533a" />
      <path d="M170 280v-13a5 5 0 0 1 10 0v13z" fill="#3a2b2a" />
      <path d="M173 192h5v8h-5z" fill="#ffd9a0" />
      <path d="M156 176h38v-5h-38z" fill="#0a1a1d" />
      <path d="M158 171v-7m8 7v-7m18 7v-7m8 7v-7m-35 0h36" stroke="#0a1a1d" strokeWidth="1.4" />
      <path d="M165 171v-18h20v18z" fill="#fff0cc" />
      <path d="M175 153v18" stroke="#8a6a4a" strokeWidth="1.400" />
      <path d="M161 154q4-14 14-18 10 4 14 18z" fill="#b4533a" />
      <path d="M175 136v-9" stroke="#0a1a1d" strokeWidth="2" />
      <circle className="scene-beam" cx="175" cy="162" r="34" fill={`url(#${id}lamp)`} />
      <g className="scene-drift [animation-duration:3s]" stroke="#e9f5ef" strokeWidth="2.400" strokeLinecap="round" opacity="0.55">
        <path d="M82 308h26m10 2h14M216 308h30m10-2h18M140 312h22" />
      </g>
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

function Towers({ list, fill, light, lit }: { list: number[][]; fill: string; light?: string; lit?: number }) {
  return (
    <>
      {list.map(([x, y, w], i) => (
        <g key={x}>
          <path d={`M${x} ${y}h${w}V272h-${w}z`} fill={fill} />
          {light &&
            Array.from({ length: 7 }, (_, row) =>
              [6, 18, 30].map((dx, column) =>
                (i * 3 + row * 5 + column * 7) % 4 < 2 && dx + 7 < w && y + 10 + row * 17 < 252 ? (
                  <path key={`${row}-${dx}`} d={`M${x + dx} ${y + 10 + row * 17}h6v8h-6z`} fill={light} opacity={lit} />
                ) : null
              )
            )}
        </g>
      ))}
    </>
  )
}

const rain = (count: number, length: number) =>
  Array.from({ length: count }, (_, i) => `M${(i * 67) % 440} ${((i * 131) % 460) - 40}l${-length * 0.3} ${length}`).join("")

function City() {
  const id = useId()
  return (
    <>
      <Fade id={`${id}sky`} from={0} to={272} list={[[0, "#08111b"], [0.55, "#1d3644"], [1, "#6c8a90"]]} />
      <Fade id={`${id}mist`} from={150} to={272} list={[[0, "#9fbcc0", 0], [0.7, "#9fbcc0", 0.32], [1, "#9fbcc0", 0.1]]} />
      <Fade id={`${id}road`} from={272} to={400} list={[[0, "#2b4049"], [0.3, "#111f27"], [1, "#05090c"]]} />
      <Glow id={`${id}lamp`} color="#ffc680" />
      <Glow id={`${id}moon`} color="#cfe4ea" strength={0.5} />
      <path d="M0 0h400v400H0z" fill={`url(#${id}sky)`} />
      <circle cx="96" cy="66" r="70" fill={`url(#${id}moon)`} />
      <Towers fill="#3b5862" list={[[4, 168, 30], [40, 140, 26], [70, 186, 40], [118, 130, 28], [156, 196, 36], [196, 150, 26], [228, 182, 44], [282, 138, 30], [320, 188, 34], [360, 154, 36]]} />
      <path d="M0 150h400v122H0z" fill={`url(#${id}mist)`} />
      <Towers fill="#1d323d" light="#d9b98a" lit={0.45} list={[[16, 178, 44], [98, 158, 42], [178, 190, 38], [262, 166, 46], [340, 196, 44]]} />
      <path d="M0 200h400v72H0z" fill={`url(#${id}mist)`} />
      <Towers fill="#0b161d" light="#ffca83" lit={0.95} list={[[-8, 112, 52], [52, 206, 40], [306, 92, 48], [358, 130, 50]]} />
      <path d="M0 272h400v128H0z" fill={`url(#${id}road)`} />
      <g className="scene-drift [animation-duration:5s]" strokeLinecap="round">
        <path d="M18 286v60M34 290v30M330 284v74M350 292v42M72 282v38" stroke="#ffca83" strokeWidth="5" opacity="0.35" />
        <path d="M108 288v26M214 284v54M286 290v34" stroke="#9fd0d8" strokeWidth="4" opacity="0.28" />
      </g>
      <g fill="none" stroke="#a9c8cf" strokeWidth="1">
        {[[96, 340], [262, 322], [322, 376], [44, 378], [214, 362]].map(([x, y], i) => (
          <ellipse key={x} className="scene-ripple" style={{ animationDelay: `-${i * 0.37}s` }} cx={x} cy={y} rx="16" ry="4" />
        ))}
      </g>
      {/* A street lamp, and someone crossing under an umbrella. */}
      <path d="M262 312V176q0-12-14-12" stroke="#05090c" strokeWidth="4" fill="none" />
      <circle cx="247" cy="170" r="54" fill={`url(#${id}lamp)`} />
      <circle cx="247" cy="168" r="6" fill="#fff0cf" />
      <g className="scene-rain [animation-duration:0.8s]" stroke="#9db8c0" strokeWidth="0.8" opacity="0.4">
        <path d={rain(90, 13)} />
      </g>
      <ellipse cx="184" cy="322" rx="34" ry="5" fill="#000" opacity="0.5" />
      <path d="M150 262a34 28 0 0 1 68 0q-8-7-17 0-8-7-17 0-9-7-17 0-9-7-17 0z" fill="#f09a66" />
      <path d="M184 234a34 28 0 0 1 34 28q-8-7-17 0-8-7-17 0z" fill="#c56f44" />
      <path d="M184 262v30" stroke="#05090c" strokeWidth="2.500" />
      <path d="M170 318l8-30-4-22q10-9 22 0l-3 22 9 30h-8l-9-26-8 26z" fill="#05090c" />
      <circle cx="185" cy="256" r="7" fill="#05090c" />
      <g className="scene-rain" stroke="#dcecf0" strokeWidth="1.500" opacity="0.55">
        <path d={rain(55, 24)} />
      </g>
    </>
  )
}

const pine = (x: number, base: number, h: number) =>
  `M${x} ${base - h}l${h * 0.16} ${h * 0.36}h-${h * 0.06}l${h * 0.2} ${h * 0.34}h-${h * 0.08}l${h * 0.22} ${h * 0.3}h-${h * 0.88}l${h * 0.22}-${h * 0.3}h-${h * 0.08}l${h * 0.2}-${h * 0.34}h-${h * 0.06}z`

/** A ridge of firs, its foot lost in the ground below it. */
const ridge = (y: number, height: number, step: number, shift: number) =>
  Array.from({ length: Math.ceil(480 / step) }, (_, i) => {
    const x = i * step + shift - 40
    const h = height * (0.65 + ((i * 7 + shift) % 5) / 9)
    const top = y - h + Math.sin(x / 70 + shift) * 8
    return `M${x} ${top}l${step * 0.2} ${h * 0.35}h-${step * 0.1}l${step * 0.35} ${h * 0.35}h-${step * 0.12}l${step * 0.4} ${h * 0.45}h-${step * 1.46}l${step * 0.4}-${h * 0.45}h-${step * 0.12}l${step * 0.35}-${h * 0.35}h-${step * 0.1}z`
  }).join("") + `M-40 ${y - 4}q120-16 240 0t240 0V400H-40z`

function Forest() {
  const id = useId()
  return (
    <>
      <Fade id={`${id}sky`} from={0} to={250} list={[[0, "#6f98a6"], [0.55, "#d8c9b4"], [1, "#ffd29e"]]} />
      <Fade id={`${id}mist`} from={-22} to={26} list={[[0, "#fdf0dc", 0], [0.6, "#fdf0dc", 0.75], [1, "#fdf0dc", 0]]} />
      <Fade id={`${id}lake`} from={318} to={400} list={[[0, "#8fb0ab"], [0.4, "#2f5a58"], [1, "#0c2523"]]} />
      <radialGradient id={`${id}ray`} gradientUnits="userSpaceOnUse" cx="216" cy="176" r="240">
        {stops([[0, "#fff4d6", 0.5], [1, "#fff4d6", 0]])}
      </radialGradient>
      <Glow id={`${id}sun`} color="#fff3cd" />
      <path d="M0 0h400v400H0z" fill={`url(#${id}sky)`} />
      <circle cx="216" cy="176" r="120" fill={`url(#${id}sun)`} />
      <circle cx="216" cy="178" r="26" fill="#fff8e4" />
      <path d="M-10 250V190l80-46 58 44 44-24 66 40 62-58 110 72v32z" fill="#9db0b0" opacity="0.8" />
      {[
        { y: 238, height: 40, step: 20, fill: "#7d9b95" },
        { y: 268, height: 58, step: 28, fill: "#557a73" },
        { y: 302, height: 74, step: 40, fill: "#2f544e" },
      ].map((layer, at) => (
        <g key={layer.y}>
          <path d={ridge(layer.y, layer.height, layer.step, at * 17)} fill={layer.fill} />
          <g transform={`translate(0 ${layer.y - 2})`}>
            <path className={cn("scene-drift [animation-duration:11s]", at === 1 && "[animation-delay:-6s]")} d="M-60-22h520v48h-520z" fill={`url(#${id}mist)`} />
          </g>
        </g>
      ))}
      <g className="scene-beam [animation-duration:6s]" fill={`url(#${id}ray)`}>
        <path d="M216 176 40 400h60zM216 176 140 400h34zM216 176l90 224h50zM216 176l200 160v44z" />
      </g>
      <path d="M-10 318h420v82H-10z" fill={`url(#${id}lake)`} />
      <g stroke="#ffe6bd" strokeWidth="2.200" strokeLinecap="round">
        <path className="scene-drift [animation-duration:4s]" d="M196 326h42M204 336h26M188 350h20m14 0h24" opacity="0.8" />
        <path className="scene-drift [animation-delay:-2s]" d="M60 334h30M318 346h40M110 368h36M262 374h30" opacity="0.4" />
      </g>
      <path d={[[2, 390, 120], [34, 396, 86], [372, 392, 132], [338, 398, 80]].map(([x, y, h]) => pine(x, y, h)).join("")} fill="#0c201e" />
      <path d="M-10 382q60-22 120 6t150 0 150-8v30H-10z" fill="#0c201e" />
      <path className="scene-drift" d="M140 120q9-9 17 0 8-9 17 0M192 100q6-6 12 0 6-6 12 0M168 144q5-5 9 0 5-5 9 0" stroke="#1d3a36" strokeWidth="2" fill="none" />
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
            // Hidden ones are not styled, painted or moving.
            at !== index && "invisible opacity-0 [content-visibility:hidden] transition-[opacity,visibility,content-visibility] [transition-behavior:allow-discrete]",
            className
          )}
        />
      ))}
    </>
  )
}
