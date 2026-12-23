import { eq } from "drizzle-orm"

import { getDb, schema } from "@/lib/db"
import {
  GENERATION_KINDS,
  parseGenerationSettings,
  type GenerationKind,
} from "@/lib/generation"
import { dispatch, listJobs, saveRunId, toJob } from "@/lib/generations"
import { requireMember } from "@/lib/server/session"
import { uploadPrefix } from "@/lib/storage"

/** The organization's generations of one kind, newest first. */
export async function GET(request: Request) {
  const member = await requireMember()
  if (member.error) return member.error

  const kind = new URL(request.url).searchParams.get("kind")
  if (!GENERATION_KINDS.includes(kind as GenerationKind)) {
    return Response.json(
      { error: "Unknown kind.", code: "invalid_kind" },
      { status: 400 }
    )
  }

  return Response.json({
    jobs: await listJobs(member.orgId, kind as GenerationKind),
  })
}

/**
 * Records the generation, hands it to its Trigger.dev task and returns
 * straight away with the job to follow.
 */
export async function POST(request: Request) {
  const member = await requireMember()
  if (member.error) return member.error
  const { userId, orgId } = member

  const settings = parseGenerationSettings(
    await request.json().catch(() => null),
    uploadPrefix(orgId)
  )
  if (!settings) {
    return Response.json(
      { error: "Invalid settings.", code: "invalid_settings" },
      { status: 400 }
    )
  }

  const db = getDb()

  let created
  try {
    ;[created] = await db
      .insert(schema.generations)
      .values({ orgId, userId, kind: settings.kind, settings })
      .returning()
  } catch (error) {
    console.error("Failed to record generation", error)
    return Response.json(
      { error: "Could not start the generation.", code: "create_failed" },
      { status: 500 }
    )
  }

  let runId
  try {
    runId = await dispatch(created)
  } catch (error) {
    console.error("Failed to start generation", error)
    // Nothing is running for this row, so drop it. If the handover did go
    // through, its run finds no row and stops.
    await db
      .delete(schema.generations)
      .where(eq(schema.generations.id, created.id))
      .catch((error) => console.error("Failed to undo generation", error))
    return Response.json(
      { error: "Could not start the generation.", code: "dispatch_failed" },
      { status: 502 }
    )
  }

  // The run exists from here on, so the generation stays recorded
  // whatever else goes wrong; the task settles it when the run ends.
  await saveRunId(created.id, runId)
  const job = await toJob({ ...created, runId }).catch((error) => {
    console.error("Failed to create a run token", error)
    // Without a token the browser cannot follow the run, only reload the job.
    return toJob(created)
  })

  return Response.json({ job })
}
