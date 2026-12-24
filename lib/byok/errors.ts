/**
 * An error whose message was written, or cleaned, to be shown to the user. Any
 * other error's message is never stored or sent back.
 */
export class SafeError extends Error {}

/** Why a user's key cannot be used. Each has one fixed, safe message. */
export const KEY_ERRORS = {
  not_configured: "This server is not set up to store API keys.",
  missing: "Your API key was removed. Add one in Settings, then try again.",
  replaced:
    "Your API key was replaced after this generation started, so it did not run on the new key. Try again.",
  unreadable: "Your saved API key could not be read. Add it again in Settings.",
  invalid_key: "AI Gateway rejected your API key. Replace it in Settings.",
  no_credit:
    "Your AI Gateway account has no credit left, or this key has reached its budget.",
}

/** A problem with the key itself: the generation cannot go on. */
export class KeyError extends SafeError {
  constructor(readonly code: keyof typeof KEY_ERRORS) {
    super(KEY_ERRORS[code])
    this.name = "KeyError"
  }
}
