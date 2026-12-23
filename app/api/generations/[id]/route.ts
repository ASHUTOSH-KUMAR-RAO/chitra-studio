import { runs } from "@trigger.dev/sdk"
import { and, eq } from "drizzle-orm"

import { getDb, schema } from "@/lib/db"
import { deleteOutputs } from "@/lib/generations"
import { requireMember } from "@/lib/server/session"

/**
 * Removes one of the organization's generations and its stored files. A
 * pending one has its run cancelled first, and keeps its row, with the run id,
 * if that fails. A run that finishes anyway finds no row and discards its
 * result.
 */
export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/generations/[id]">
) {
  const member = await requireMember()
  if (member.error) return member.error

  const { id } = await params
  const db = getDb()
  const mine = and(
    eq(schema.generations.id, id),
    eq(schema.generations.orgId, member.orgId)
  )

  const [generation] = await db
    .select({
      status: schema.generations.status,
      runId: schema.generations.runId,
    })
    .from(schema.generations)
    .where(mine)
    // An id that is not a uuid matches nothing.
    .catch(() => [])

  if (!generation) {
    return Response.json(
      { error: "Generation not found.", code: "not_found" },
      { status: 404 }
    )
  }

  if (generation.status === "pending") {
    // The run id is recorded right after the handover, or by `reconcile`.
    if (!generation.runId) {
      return Response.json(
        { error: "Still starting. Try again shortly.", code: "still_starting" },
        { status: 409 }
      )
    }
    try {
      await runs.cancel(generation.runId)
    } catch (error) {
      console.error("Failed to cancel the run of generation", id, error)
      return Response.json(
        { error: "Could not cancel the generation.", code: "cancel_failed" },
        { status: 502 }
      )
    }
  }

  const [removed] = await db
    .delete(schema.generations)
    .where(mine)
    .returning({ outputs: schema.generations.outputs })
  if (removed) await deleteOutputs(removed)

  return new Response(null, { status: 204 })
}
