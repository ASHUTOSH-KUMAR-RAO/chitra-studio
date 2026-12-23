import { and, eq } from "drizzle-orm"

import { getDb, schema } from "@/lib/db"
import { deleteOutputs } from "@/lib/generations"
import { requireMember } from "@/lib/server/session"

/**
 * Removes one of the organization's generations and its stored files. A run
 * still working on it finds no row and discards its result.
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

  try {
    const [removed] = await db
      .delete(schema.generations)
      .where(mine)
      .returning({ outputs: schema.generations.outputs })
    if (removed) await deleteOutputs(removed)
  } catch {
    // An id that is not a uuid matches nothing.
  }

  return new Response(null, { status: 204 })
}
