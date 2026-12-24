import { eq } from "drizzle-orm"

import { currentKeyVersion } from "@/lib/byok/crypto"
import { KEY_ERRORS } from "@/lib/byok/errors"
import { keyStatus } from "@/lib/byok/store"
import { getDb, schema } from "@/lib/db"
import {
  GENERATION_KINDS,
  parseGenerationSettings,
  type GenerationKind,
} from "@/lib/generation"
import { dispatch, listJobs, saveRunId, toJob } from "@/lib/generations"
import { reportError } from "@/lib/monitoring/server"
import { readJson, requireUser, requireUserForChange } from "@/lib/server/session"
import { UPLOADS_ROOT, uploadPrefix } from "@/lib/storage"

/** The request fields that name an uploaded file. */
const UPLOAD_FIELDS = [
  "startFrame",
  "endFrame",
  "clip",
  "references",
  "portrait",
  "products",
]

function namesForeignUpload(body: unknown, ownPrefix: string) {
  if (typeof body !== "object" || body === null) return false
  return Object.entries(body)
    .filter(([field]) => UPLOAD_FIELDS.includes(field))
    .flatMap(([, value]): unknown[] => [value].flat())
    .some(
      (key) =>
        typeof key === "string" &&
        key.startsWith(UPLOADS_ROOT) &&
        !key.startsWith(ownPrefix)
    )
}

/** The user's generations of one kind, newest first. */
export async function GET(request: Request) {
  const user = await requireUser(request)
  if (user.error) return user.error

  const kind = new URL(request.url).searchParams.get("kind")
  if (!GENERATION_KINDS.includes(kind as GenerationKind)) {
    return Response.json(
      { error: "Unknown kind.", code: "invalid_kind" },
      { status: 400 }
    )
  }

  return Response.json({
    jobs: await listJobs(user.userId, kind as GenerationKind),
  })
}

/**
 * Records the generation, hands it to its Trigger.dev task and returns
 * straight away with the job to follow.
 */
export async function POST(request: Request) {
  const user = await requireUserForChange(request)
  if (user.error) return user.error
  const { userId } = user

  const body = await readJson(request)
  // Another user's upload is reported as not found.
  if (namesForeignUpload(body, uploadPrefix(userId))) {
    return Response.json(
      { error: "File not found.", code: "not_found" },
      { status: 404 }
    )
  }

  const settings = parseGenerationSettings(body, uploadPrefix(userId))
  if (!settings) {
    return Response.json(
      { error: "Invalid settings.", code: "invalid_settings" },
      { status: 400 }
    )
  }

  // No job could open its key, so none is recorded.
  try {
    currentKeyVersion()
  } catch {
    console.error("Cannot start generations: BYOK_MASTER_KEYS is missing or invalid.")
    return Response.json(
      { error: KEY_ERRORS.not_configured, code: "not_configured" },
      { status: 503 }
    )
  }

  // The job is tied to the key saved now, and runs on no other.
  const key = await keyStatus(userId)
  if (!key) {
    return Response.json(
      { error: "Add your API key in Settings first.", code: "no_api_key" },
      { status: 409 }
    )
  }

  const db = getDb()

  let created
  try {
    ;[created] = await db
      .insert(schema.generations)
      .values({ userId, kind: settings.kind, settings, keyId: key.keyId })
      .returning()
  } catch (error) {
    await reportError("Failed to record generation", error, "api")
    return Response.json(
      { error: "Could not start the generation.", code: "create_failed" },
      { status: 500 }
    )
  }

  let runId
  try {
    runId = await dispatch(created)
  } catch (error) {
    await reportError("Failed to start generation", error, "api")
    // Nothing is running for this row, so drop it. If the handover did go
    // through, its run finds no row and stops.
    await db
      .delete(schema.generations)
      .where(eq(schema.generations.id, created.id))
      .catch((error) => reportError("Failed to undo generation", error, "api"))
    return Response.json(
      { error: "Could not start the generation.", code: "dispatch_failed" },
      { status: 502 }
    )
  }

  // The run exists from here on, so the generation stays recorded
  // whatever else goes wrong; the task settles it when the run ends.
  await saveRunId(created.id, runId)
  const job = await toJob({ ...created, runId }).catch(async (error) => {
    await reportError("Failed to create a run token", error, "api")
    // Without a token the browser cannot follow the run, only reload the job.
    return toJob(created)
  })

  return Response.json({ job })
}
