import posthog from "posthog-js"

import { sanitizeError, scrubEvent } from "@/lib/monitoring/scrub"

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY

/** Errors only: no cookies or storage, no autocapture, replay or page views. */
export function initMonitoring() {
  if (!key) return

  posthog.init(key, {
    api_host:
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    persistence: "memory",
    person_profiles: "never",
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_exceptions: false,
    capture_performance: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    rageclick: false,
    save_referrer: false,
    save_campaign_params: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_product_tours: true,
    disable_conversations: true,
    disable_web_experiments: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    before_send: scrubEvent,
  })
}

export function captureClientError(
  error: unknown,
  labels: Record<string, string>
) {
  if (key) posthog.captureException(sanitizeError(error), labels)
}
