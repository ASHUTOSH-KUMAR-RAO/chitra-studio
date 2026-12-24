import { requireUserForChange } from "@/lib/server/session"
import {
  UPLOAD_TTL_MS,
  extensionFor,
  listObjects,
  putObject,
  uploadPrefix,
} from "@/lib/storage"
import { MAX_CLIP_BYTES, MAX_IMAGE_BYTES } from "@/lib/upload-limits"

const MB = 1024 * 1024

/** What a user may upload as a reference, and how large it may be. */
const LIMITS: Record<string, number> = {
  "image/jpeg": MAX_IMAGE_BYTES,
  "image/png": MAX_IMAGE_BYTES,
  "image/webp": MAX_IMAGE_BYTES,
  "video/mp4": MAX_CLIP_BYTES,
  "video/quicktime": MAX_CLIP_BYTES,
}

/**
 * What one user may hold at a time. Uploads expire after a day (see
 * the `sweep-uploads` task), so this is also the most it can add in a day.
 */
const QUOTA = { bytes: 2048 * MB, files: 200 }

/**
 * Stores a reference image or clip in the user's part of the bucket
 * and returns its key, which a generation request can then point at.
 */
export async function POST(request: Request) {
  const user = await requireUserForChange(request)
  if (user.error) return user.error

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")

  if (!(file instanceof File)) {
    return Response.json({ error: "Attach a file.", code: "missing_file" }, { status: 400 })
  }

  const limit = LIMITS[file.type]
  if (!limit) {
    return Response.json(
      {
        error: "Use a JPEG, PNG or WebP image, or an MP4 or MOV clip.",
        code: "unsupported_type",
      },
      { status: 415 }
    )
  }
  if (file.size > limit) {
    return Response.json(
      {
        error: `That file is over the ${limit / MB} MB limit.`,
        code: "file_too_large",
      },
      { status: 413 }
    )
  }

  const prefix = uploadPrefix(user.userId)
  const expired = Date.now() - UPLOAD_TTL_MS
  // Expired files are on their way out and do not count.
  const stored = (await listObjects(prefix)).filter(
    (object) => object.modifiedAt.getTime() > expired
  )
  const bytes = stored.reduce((total, object) => total + object.size, 0)
  if (stored.length >= QUOTA.files || bytes + file.size > QUOTA.bytes) {
    return Response.json(
      {
        error:
          "You have reached your limit for reference uploads. They clear a day after they are added.",
        code: "upload_quota",
      },
      { status: 429 }
    )
  }

  const key = `${prefix}${crypto.randomUUID()}.${extensionFor(file.type)}`
  await putObject(key, new Uint8Array(await file.arrayBuffer()), file.type)

  return Response.json({ key })
}
