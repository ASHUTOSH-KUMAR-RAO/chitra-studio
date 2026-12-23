/**
 * What may leave the app in an error report. Error messages can quote prompts,
 * keys, cookies, emails and signed URLs, so they are never sent: only the
 * error's type, where it was thrown and our own labels.
 */

const REMOVED = "(removed)"

/** Every other event property is dropped. */
const KEPT = new Set([
  // Needed by PostHog to accept the event. `token` is the public project key.
  "token",
  "distinct_id",
  "$lib",
  "$lib_version",
  "$process_person_profile",
  "$geoip_disable",
  "$exception_level",
  "$exception_list",
  // Our labels: fixed names and ids, never anything a user typed.
  "source",
  "route",
  "method",
  "task",
  "run_id",
  "kind",
])

const FRAME = /^(\s+at .+|\S*@\S+):\d+:\d+\)?$/

const safeName = (name: unknown) =>
  typeof name === "string" && /^[A-Za-z_]{1,60}$/.test(name) ? name : "Error"

/** A copy with the same type and stack frames, and no message or cause. */
export function sanitizeError(error: unknown) {
  const source = error instanceof Error ? error : new Error()
  const name = safeName(source.name)

  let stack = source.stack ?? ""
  // The message is cut out first: it may hold lines that look like frames.
  const at = source.message ? stack.indexOf(source.message) : -1
  if (at >= 0) stack = stack.slice(at + source.message.length)

  const safe = new Error(REMOVED)
  safe.name = name
  safe.stack = [
    `${name}: ${REMOVED}`,
    ...stack.split("\n").filter((line) => FRAME.test(line)),
  ].join("\n")
  return safe
}

type Frame = Record<string, unknown>
type Exception = {
  type?: unknown
  mechanism?: unknown
  stacktrace?: { type?: string; frames?: Frame[] }
}

function scrubFrame(frame: Frame) {
  const { filename, lineno, colno, platform, in_app } = frame
  return {
    function: frame.function,
    lineno,
    colno,
    platform,
    in_app,
    // Without the query, or the folders above the project.
    filename:
      typeof filename === "string"
        ? filename
            .replaceAll("\\", "/")
            .split(/[?#]/)[0]
            .replace(/^.*?\/(?=(\.next|node_modules|app|components|lib|src)\/)/, "")
        : undefined,
  }
}

function scrubException({ type, mechanism, stacktrace }: Exception) {
  return {
    type: safeName(type),
    value: REMOVED,
    mechanism,
    stacktrace: stacktrace && {
      type: stacktrace.type,
      frames: stacktrace.frames?.map(scrubFrame),
    },
  }
}

/** The `before_send` hook of both PostHog clients. Only errors get through. */
export function scrubEvent<
  T extends { event?: string; properties?: Record<string, unknown> },
>(event: T | null): T | null {
  if (event?.event !== "$exception") return null

  const properties = Object.fromEntries(
    Object.entries(event.properties ?? {}).filter(([key]) => KEPT.has(key))
  )
  const list = properties.$exception_list
  if (Array.isArray(list)) {
    properties.$exception_list = (list as Exception[]).map(scrubException)
  }

  return { ...event, properties, $set: undefined, $set_once: undefined }
}
