/**
 * The landing page's stock media. `media.json` is the one list of who made
 * what; the credits page and MEDIA-CREDITS.md say the same.
 */
import media from "@/lib/media.json"

export type PhotoId = keyof typeof media.photos

export const photo = (id: PhotoId) => {
  const entry = media.photos[id] as { position?: string }
  return { src: `/media/${id}.webp`, position: entry.position }
}

export const HERO = [
  { id: "lighthouse", prompt: "A lighthouse at dusk" },
  { id: "city", prompt: "A city in the rain" },
  { id: "forest", prompt: "A forest at dawn" },
] as const

/** Where the clips live: `media-local/` through `/clips`, or a storage bucket. */
const CLIP_BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "/clips").replace(/\/$/, "")

/** The clip for a camera move, if that move is meant to have one. */
export const clipUrl = (slug: string) => (slug in media.clips ? `${CLIP_BASE}/${slug}.mp4` : null)

export const CREDITS = [
  ...Object.values(media.photos).map((entry) => ({ ...entry, licence: "Unsplash License" })),
  ...Object.entries(media.clips).map(([slug, entry]) => ({
    ...entry,
    place: `Clip, not in the repository: ${slug}.mp4`,
    licence: "Pexels License",
  })),
]
