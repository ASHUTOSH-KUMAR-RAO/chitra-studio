import { randomUUID } from "node:crypto"
import { and, eq } from "drizzle-orm"

import { currentKeyVersion, open, seal } from "@/lib/byok/crypto"
import { KeyError } from "@/lib/byok/errors"
import { getDb, schema } from "@/lib/db"
import { reportError } from "@/lib/monitoring/server"

const { apiKeys } = schema

/** What may be shown of a saved key. Nothing else about it leaves the server. */
export async function keyStatus(userId: string) {
  const [row] = await getDb()
    .select({ keyId: apiKeys.keyId, last4: apiKeys.last4, addedAt: apiKeys.addedAt })
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId))
  return row ?? null
}

/** Saves the user's key, over any earlier one, under a new key ID. */
export async function saveKey(userId: string, apiKey: string) {
  const values = {
    keyId: randomUUID(),
    ...seal(userId, apiKey),
    last4: apiKey.slice(-4),
    addedAt: new Date(),
  }
  await getDb()
    .insert(apiKeys)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: apiKeys.userId, set: values })
}

export async function removeKey(userId: string) {
  await getDb().delete(apiKeys).where(eq(apiKeys.userId, userId))
}

/**
 * Decrypts the user's key, to be used at once and not kept. With `keyId`, only
 * that key will do: a job never moves on to a key saved after it started.
 */
export async function loadKey(userId: string, keyId?: string) {
  const [row] = await getDb().select().from(apiKeys).where(eq(apiKeys.userId, userId))
  if (!row) throw new KeyError("missing")
  if (keyId !== undefined && row.keyId !== keyId) throw new KeyError("replaced")

  const apiKey = open(userId, row)

  // Master key rotation: move the row to the newest one as it is used. The key
  // is already open, so a failed write is left for the next use.
  if (row.keyVersion !== currentKeyVersion()) {
    await getDb()
      .update(apiKeys)
      .set(seal(userId, apiKey))
      .where(and(eq(apiKeys.userId, userId), eq(apiKeys.keyId, row.keyId)))
      .catch((error) =>
        reportError("Failed to move an API key to the newest master key", error, "server")
      )
  }
  return apiKey
}
