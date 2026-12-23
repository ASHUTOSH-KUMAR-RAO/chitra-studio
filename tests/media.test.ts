import { existsSync, readFileSync } from "node:fs"
import { expect, test } from "vitest"

import media from "../lib/media.json"
import { presets } from "../lib/presets"

const photos = Object.entries(media.photos) as [string, { page: string; layers?: string[] }][]

test("every landing photo is in the repository, used once and credited", () => {
  const credits = readFileSync("MEDIA-CREDITS.md", "utf8")
  for (const [id, { page, layers }] of photos) {
    for (const file of layers ? layers.map((layer) => `${id}-${layer}`) : [id]) {
      expect(existsSync(`public/media/${file}.webp`), file).toBe(true)
    }
    expect(credits).toContain(page)
  }
  expect(new Set(photos.map(([, { page }]) => page)).size).toBe(photos.length)
  for (const { page } of Object.values(media.clips)) expect(credits).toContain(page)
})

test("every camera move has a photo to fall back on", () => {
  for (const { slug } of presets) expect(media.photos).toHaveProperty(`move-${slug}`)
})
