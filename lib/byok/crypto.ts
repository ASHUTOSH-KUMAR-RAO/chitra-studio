/**
 * AES-256-GCM for the users' API keys. The user ID is authenticated with each
 * one, so a row copied to another user does not decrypt.
 *
 * The master keys come from BYOK_MASTER_KEYS, as "2:<base64>,1:<base64>". The
 * first seals new keys; the others only open what they sealed earlier.
 */
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"

import { KeyError } from "@/lib/byok/errors"

const ALGORITHM = "aes-256-gcm"
const TAG_BYTES = 16
/** Far below what 32 random bytes hold, far above a repeated phrase or zeros. */
const MIN_DISTINCT_BYTES = 16

export type Sealed = {
  ciphertext: string
  iv: string
  authTag: string
  keyVersion: number
}

/** The master keys, newest first. Throws if any is missing or weak. */
function masterKeys() {
  const entries = (process.env.BYOK_MASTER_KEYS ?? "").split(",")
  const keys = entries.map((entry) => {
    const [, version, encoded] = entry.trim().match(/^([1-9]\d{0,5}):([A-Za-z0-9+/]{43}=)$/) ?? []
    const key = Buffer.from(encoded ?? "", "base64")
    if (key.length !== 32 || new Set(key).size < MIN_DISTINCT_BYTES) {
      throw new KeyError("not_configured")
    }
    return { version: Number(version), key }
  })
  if (new Set(keys.map((entry) => entry.version)).size !== keys.length) {
    throw new KeyError("not_configured")
  }
  return keys
}

export function currentKeyVersion() {
  return masterKeys()[0].version
}

export function seal(userId: string, plaintext: string): Sealed {
  const [{ version, key }] = masterKeys()
  const iv = randomBytes(12)
  const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: TAG_BYTES })
  cipher.setAAD(Buffer.from(userId))
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()])

  return {
    ciphertext: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
    keyVersion: version,
  }
}

export function open(userId: string, sealed: Sealed): string {
  const match = masterKeys().find((entry) => entry.version === sealed.keyVersion)
  if (!match) throw new KeyError("unreadable")

  try {
    const decipher = createDecipheriv(ALGORITHM, match.key, Buffer.from(sealed.iv, "base64"), {
      // A shortened tag is refused.
      authTagLength: TAG_BYTES,
    })
    decipher.setAAD(Buffer.from(userId))
    decipher.setAuthTag(Buffer.from(sealed.authTag, "base64"))
    return Buffer.concat([
      decipher.update(Buffer.from(sealed.ciphertext, "base64")),
      decipher.final(),
    ]).toString("utf8")
  } catch {
    throw new KeyError("unreadable")
  }
}
