import { runs } from "@trigger.dev/sdk"
import { and, eq } from "drizzle-orm"

import { getDb, schema } from "@/lib/db"
import { deleteOutputs } from "@/lib/generations"
import { reportError } from "@/lib/monitoring/server"
import { requireUserForChange } from "@/lib/server/session"
import { apiError } from "@/lib/server/api-error"

/**
 * Removes one of the user's generations and its stored files. A
 * pending one has its run cancelled first, and keeps its row, with the run id,
 * if that fails. A run that finishes anyway finds no row and discards its
 * result.
 */
export async function DELETE(
  request: Request,
  { params }: RouteContext<"/api/generations/[id]">
) {
  const user = await requireUserForChange(request)
  if (user.error) return user.error

  const { id } = await params
  const db = getDb()
  const mine = and(
    eq(schema.generations.id, id),
    eq(schema.generations.userId, user.userId)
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
    return apiError(404, "not_found", "Generation not found.")
  }

  if (generation.status === "pending") {
    // The run id is recorded right after the handover, or by `reconcile`.
    if (!generation.runId) {
      return apiError(409, "still_starting", "Still starting. Try again shortly.")
    }
    try {
      await runs.cancel(generation.runId)
    } catch (error) {
      await reportError("Failed to cancel a run", error, "api")
      return apiError(502, "cancel_failed", "Could not cancel the generation.")
    }
  }

  const [removed] = await db
    .delete(schema.generations)
    .where(mine)
    .returning({ outputs: schema.generations.outputs })
  if (removed) await deleteOutputs(removed)

  return new Response(null, { status: 204 })
}
