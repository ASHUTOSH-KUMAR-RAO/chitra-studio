import { readFile } from "node:fs/promises"
import path from "node:path"

const missing = () => new Response(null, { status: 404 })

/**
 * Serves the hand-downloaded clips in `media-local/` when no media bucket is
 * set. A fresh clone has none, and the page shows its photos instead.
 */
export async function GET(request: Request, { params }: RouteContext<"/clips/[file]">) {
  const { file } = await params
  if (!/^[a-z0-9-]+\.mp4$/.test(file)) return missing()

  // ponytail: reads the whole file for each range; a bucket serves them at launch.
  let bytes: Buffer
  try {
    bytes = await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "media-local", file))
  } catch {
    return missing()
  }

  const headers = { "content-type": "video/mp4", "accept-ranges": "bytes" }
  // Safari only plays video from a server that answers ranges.
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "")
  if (!range) return new Response(new Uint8Array(bytes), { headers })
  const start = Number(range[1])
  const end = Math.min(range[2] ? Number(range[2]) : bytes.length - 1, bytes.length - 1)
  if (start > end) {
    return new Response(null, { status: 416, headers: { "content-range": `bytes */${bytes.length}` } })
  }
  return new Response(new Uint8Array(bytes.subarray(start, end + 1)), {
    status: 206,
    headers: { ...headers, "content-range": `bytes ${start}-${end}/${bytes.length}` },
  })
}
