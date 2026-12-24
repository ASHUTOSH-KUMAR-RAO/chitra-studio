import { readFileSync } from "node:fs"
import { expect, test } from "vitest"

const css = readFileSync("app/globals.css", "utf8")

const rgb = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
const luminance = (colour: number[]) =>
  colour
    .map((c) => c / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a: number[], b: number[]) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

test.each([":root", ":root.dark"])("text stays AA where it crosses a lens line (%s)", (selector) => {
  const block = css.split(`\n${selector} {`)[1].split("}")[0]
  const token = (name: string) => rgb(block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))![1])
  const alpha = Number(css.match(/var\(--border\) (\d+)%, transparent\) 7\.5px/)![1]) / 100
  for (const ground of ["background", "band"]) {
    const line = token(ground).map((c, i) => c * (1 - alpha) + token("border")[i] * alpha)
    for (const text of ["foreground", "muted-foreground", "primary", "soft"])
      expect(contrast(token(text), line), `${text} on ${ground}`).toBeGreaterThanOrEqual(4.5)
  }
})

test("text on a photo stays AA, even over a white one", () => {
  const scrim = Number(css.match(/rgb\(0 0 0 \/ ([\d.]+)\) calc\(100% - 2\.5rem\)/)![1])
  const ground = [255, 255, 255].map((c) => c * (1 - scrim))
  for (const name of ["media-foreground", "media-muted", "media-accent"])
    expect(contrast(rgb(css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))![1]), ground), name).toBeGreaterThanOrEqual(4.5)
})
