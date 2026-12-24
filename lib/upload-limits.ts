/** Imported by next.config.ts too, so this file imports nothing. */
const MB = 1024 * 1024

/** The largest reference image and clip a user may upload. */
export const MAX_IMAGE_BYTES = 20 * MB
export const MAX_CLIP_BYTES = 100 * MB

/** The largest upload request: the biggest file, plus the form around it. */
export const MAX_UPLOAD_BODY_BYTES = MAX_CLIP_BYTES + MB
