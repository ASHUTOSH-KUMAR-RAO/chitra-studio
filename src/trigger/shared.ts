import {
  generateText,
  type ModelMessage,
  experimental_getVideoStatus as getVideoStatus,
  experimental_startVideo as startVideo,
} from "ai"
import { AbortTaskRunError, logger, metadata, wait } from "@trigger.dev/sdk"
import { eq } from "drizzle-orm"

import { KeyError, SafeError } from "@/lib/byok/errors"
import { withGateway, type KeyOwner } from "@/lib/byok/gateway"
import { DIRECTOR_MODEL } from "@/lib/catalog"
import { getDb, schema } from "@/lib/db"
import type { GenerationRow, StoredOutput } from "@/lib/db/schema"
import { failGeneration } from "@/lib/generations"
import { captureError } from "@/lib/monitoring/server"
import { deleteObject, outputKey, putObject, signUrl } from "@/lib/storage"

/** Every generation task is triggered with just the row to work on. */
export type GenerationPayload = { generationId: string }

/** Long enough that the run is suspended (and unbilled) between checks. */
const POLL_INTERVAL_SECONDS = 10
/** Wall-clock limit on one video, waits included. */
const VIDEO_TIMEOUT_MS = 30 * 60 * 1000
/** Provider links to our references must outlive the longest generation. */
const REFERENCE_LINK_TTL = 2 * 60 * 60

export async function loadGeneration(id: string) {
  const [row] = await getDb()
    .select()
    .from(schema.generations)
    .where(eq(schema.generations.id, id))

  // The user removed it before the run started.
  if (!row) {
    throw new AbortTaskRunError("The generation was removed.")
  }
  return row
}

/** Tells the browser, through run metadata, which step the run is on. */
export function reportStep(step: string) {
  metadata.set("step", step)
}

/** A link a model provider can fetch one of our stored references from. */
export function referenceUrl(key: string) {
  return signUrl(key, { expiresIn: REFERENCE_LINK_TTL })
}

/** Shared `onFailure`: record the error, if its message is one of ours. */
export async function settleFailure({
  payload,
  error,
}: {
  payload: GenerationPayload
  error: unknown
}) {
  await failGeneration(
    payload.generationId,
    error instanceof SafeError || error instanceof AbortTaskRunError
      ? error.message
      : "The generation failed."
  )
}

export type GeneratedFile = { body: Uint8Array; contentType: string }

/**
 * Copies the results into the bucket and marks the generation completed. The
 * provider has already been paid by now, so each upload tries a few times.
 */
export async function completeGeneration(row: GenerationRow, files: GeneratedFile[]) {
  const outputs: StoredOutput[] = files.map((file, index) => ({
    key: outputKey(row.userId, row.id, index, file.contentType),
    contentType: file.contentType,
  }))
  // Nothing points at the files until the row does, so they are removed here
  // whenever the row will not: a failed batch, or a removed generation.
  const discard = () =>
    Promise.all(
      outputs.map((output) =>
        deleteObject(output.key).catch(async (error) => {
          logger.error("Failed to delete a stored result", { key: output.key, error })
          await captureError(error, { source: "worker" })
        })
      )
    )

  try {
    for (const [index, file] of files.entries()) {
      for (let attempt = 1; ; attempt++) {
        try {
          await putObject(outputs[index].key, file.body, file.contentType)
          break
        } catch (error) {
          if (attempt === 3) throw error
          logger.warn("Storing a result failed, retrying", { error, attempt })
          await new Promise((resolve) => setTimeout(resolve, attempt * 2000))
        }
      }
    }
  } catch (error) {
    await discard()
    throw error
  }

  const db = getDb()
  const updated = await db
    .update(schema.generations)
    .set({ status: "completed", outputs, completedAt: new Date() })
    .where(eq(schema.generations.id, row.id))
    .returning({ id: schema.generations.id })

  // The user removed the generation while it was running: drop the result.
  if (updated.length === 0) await discard()

  return { generationId: row.id, outputs: outputs.length }
}

/**
 * Has the director model write a prompt for the video model. The generation is
 * already started, so a failure falls back to `fallback`, unless the user's key
 * is the problem.
 */
export async function askDirector(
  owner: KeyOwner,
  request: { instructions: string } & ({ prompt: string } | { messages: ModelMessage[] }),
  { fallback, warning }: { fallback: string; warning: string }
) {
  try {
    const { text } = await withGateway(owner, (gateway) =>
      generateText({ model: gateway.languageModel(DIRECTOR_MODEL), ...request })
    )
    return text.trim() || fallback
  } catch (error) {
    if (error instanceof KeyError) throw error
    logger.warn(warning, { error })
    return fallback
  }
}

type ProviderVideo =
  | { type: "url"; url: string }
  | { type: "base64"; data: string; mediaType: string }

/** Reads the finished video into memory, whichever way the provider sent it. */
async function readVideo(video: ProviderVideo): Promise<GeneratedFile> {
  if (video.type === "base64") {
    return {
      body: Buffer.from(video.data, "base64") as Uint8Array,
      contentType: video.mediaType,
    }
  }

  const response = await fetch(video.url)
  if (!response.ok) {
    throw new SafeError(`Downloading the video failed with ${response.status}.`)
  }
  return {
    body: new Uint8Array(await response.arrayBuffer()),
    contentType: response.headers.get("content-type") ?? "video/mp4",
  }
}

/**
 * Generates one video on AI Gateway with the owner's key: starts the job, then
 * checks on it until the provider reports a result. The run is suspended
 * between checks, and the key is loaded again for each, never held across one.
 */
export async function generateVideo(
  owner: KeyOwner,
  { model, ...request }: Parameters<typeof startVideo>[0] & { model: string }
): Promise<GeneratedFile> {
  const { operation } = await withGateway(owner, (gateway) =>
    startVideo({ ...request, model: gateway.videoModel(model) })
  )
  logger.info("Video generation started")

  const deadline = Date.now() + VIDEO_TIMEOUT_MS

  while (Date.now() < deadline) {
    await wait.for({ seconds: POLL_INTERVAL_SECONDS })

    let result: Awaited<ReturnType<typeof getVideoStatus>>
    try {
      result = await withGateway(owner, async (gateway, clean) => {
        const status = await getVideoStatus(gateway.videoModel(model), { operation })
        return status.status === "error"
          ? { ...status, error: clean(status.error) }
          : status
      })
    } catch (error) {
      // A removed, replaced or rejected key will not come right by waiting. A
      // video already started is not given up for lack of credit, though.
      if (error instanceof KeyError && error.code !== "no_credit") throw error
      // Any other failed check is retried on the next tick.
      logger.warn("Video status check failed", { error })
      continue
    }

    if (result.status === "pending") continue
    if (result.status === "error") throw new AbortTaskRunError(result.error)

    const video = result.videos[0]
    if (video?.type !== "url" && video?.type !== "base64") {
      throw new AbortTaskRunError(
        "The generation finished without a playable video."
      )
    }

    // The provider-hosted link expires, so the bytes are read right away.
    for (let attempt = 1; ; attempt++) {
      try {
        return await readVideo(video)
      } catch (error) {
        if (attempt === 3) throw error
        logger.warn("Reading the video failed, retrying", { error, attempt })
        await new Promise((resolve) => setTimeout(resolve, attempt * 2000))
      }
    }
  }

  throw new AbortTaskRunError("The generation timed out.")
}
