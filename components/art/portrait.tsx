// A code-drawn portrait for Lipsync: a face in three-quarter light, mid-word,
// with the voice beside it.

import { useId } from "react"

export function Portrait({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <radialGradient id={`${id}wall`} cx="0.62" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#4a4440" />
        <stop offset="1" stopColor="#111" />
      </radialGradient>
      <linearGradient id={`${id}skin`} x1="1" y1="0.1" x2="0" y2="0.8">
        <stop offset="0" stopColor="#f3c9a2" />
        <stop offset="0.5" stopColor="#d49a72" />
        <stop offset="1" stopColor="#8d5741" />
      </linearGradient>
      <linearGradient id={`${id}hair`} x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a3a2c" />
        <stop offset="0.45" stopColor="#271813" />
        <stop offset="1" stopColor="#120b09" />
      </linearGradient>
      <linearGradient id={`${id}coat`} x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c4603f" />
        <stop offset="1" stopColor="#4c2118" />
      </linearGradient>
      <path d="M0 0h400v250H0z" fill={`url(#${id}wall)`} />
      {/* Hair behind the shoulders. */}
      <path d="M170 24c-52 0-72 40-70 84 1 30-6 48-22 66 22 14 52 12 66-2l74 2c20 12 46 8 58-6-20-16-24-34-24-62 2-48-30-82-82-82z" fill={`url(#${id}hair)`} />
      <path d="M62 250c8-44 44-62 86-72h52c44 10 78 28 88 72z" fill={`url(#${id}coat)`} />
      <path d="M150 140h46v40q-4 22-24 30-20-10-22-30z" fill="#b0765a" />
      <path d="M150 158q22 24 46 4v-18h-46z" fill="#7d4c3a" opacity="0.6" />
      <path d="M148 178q4 26 24 36 20-8 26-36l-8 2q-4 18-18 24-14-8-17-24z" fill="#efe6da" />
      {/* Ears, then the face over them. */}
      <path d="M124 102q-10-2-8 12t13 15zM220 102q10-2 8 12t-13 15z" fill="#c98e69" />
      <path d="M172 44c-30 0-50 22-50 56 0 22 4 38 14 50 10 13 23 22 36 22s27-9 37-22c10-13 13-30 13-50 0-34-20-56-50-56z" fill={`url(#${id}skin)`} />
      <path d="M196 160c12-10 24-30 25-58-4 24-10 40-20 52z" fill="#fbe0c2" opacity="0.55" />
      {/* Brows, eyes and nose. */}
      <path d="M138 93q12-8 27-2M182 91q15-6 27 2" stroke="#3a241b" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M141 105q11-9 23 0-12 7-23 0zM183 105q11-9 23 0-12 7-23 0z" fill="#f4ebe2" />
      <g fill="#3b2418">
        <circle cx="154" cy="104.5" r="4.6" />
        <circle cx="196" cy="104.5" r="4.6" />
      </g>
      <g fill="#fff">
        <circle cx="155.8" cy="102.6" r="1.5" />
        <circle cx="197.8" cy="102.6" r="1.5" />
      </g>
      <path d="M140 105q11-11 25-1M182 104q11-10 25 1" stroke="#2a1812" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M173 100q-2 18-8 28 6 6 17 1" stroke="#9a604a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="146" cy="126" rx="11" ry="6" fill="#d9705a" opacity="0.28" />
      <ellipse cx="203" cy="126" rx="11" ry="6" fill="#e8836a" opacity="0.32" />
      {/* A mouth caught mid-word. */}
      <path d="M156 142q9-8 16-4 8-4 17 4-16 3-33 0z" fill="#a94a3c" />
      <path d="M158 142q15 3 29 0-4 12-14 12t-15-12z" fill="#3c1712" />
      <path d="M161 143q12 2 23 0l-2 3.500q-10 2-19 0z" fill="#f4ebe2" />
      <path d="M158 144q15 18 30 0-3 17-15 17t-15-17z" fill="#c0604c" />
      {/* Hair over the brow. */}
      <path d="M121 108c-8-48 18-78 54-78 34 0 57 24 49 76-4-24-10-36-20-44-14 16-44 24-70 18-8 6-12 16-13 28z" fill={`url(#${id}hair)`} />
      <path d="M150 44q34-14 58 12M136 60q14-18 40-20" stroke="#7a5340" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
      {/* Rim light from the other side. */}
      <path d="M121 74q-18 30-12 72" stroke="#f09a66" strokeWidth="2.500" fill="none" strokeLinecap="round" opacity="0.7" />
      <g stroke="#f09a66" strokeWidth="5" strokeLinecap="round">
        {[8, 18, 34, 52, 30, 44, 20, 12, 6].map((h, i) => (
          <path key={i} className="voice-bar" style={{ animationDelay: `-${i * 0.13}s` }} d={`M${268 + i * 13} ${126 - h}v${h * 2}`} opacity={1 - i * 0.07} />
        ))}
      </g>
    </svg>
  )
}
