import type { CaptureResult, PostHogConfig } from "posthog-js";

/**
 * Product analytics (PostHog). Initialised only when a project token is
 * provided at build time, so local development, tests and forks without the
 * variable never send events.
 *
 * Privacy boundaries (see FEATURES.md SYS-03):
 * - Autocapture records clicks on links and buttons only. Typed values,
 *   input changes and form submissions are never captured.
 * - Query strings inside hash routes (`#/oferty?query=...`) are removed from
 *   every property before sending, because they can hold typed search text.
 * - Containers that show candidate details carry the `ph-no-capture` class,
 *   which excludes them from autocapture entirely.
 * - Session recording is disabled in code; anonymous visitors only
 *   (no person profiles, no identify calls).
 * - The library is loaded as a separate chunk after start-up, so it never
 *   delays the first render and key-less builds never download it.
 */
export const DEFAULT_POSTHOG_HOST = "https://eu.i.posthog.com";

const HASH_ROUTE_QUERY = /(#\/[^?#\s"']*)\?[^#\s"']*/g;

/** Removes query strings that follow a hash route, recursively. */
export function stripHashRouteQueries<T>(value: T): T {
  if (typeof value === "string") return value.replace(HASH_ROUTE_QUERY, "$1") as T;
  if (Array.isArray(value)) return value.map(stripHashRouteQueries) as T;
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, stripHashRouteQueries(item)]),
    ) as T;
  }
  return value;
}

export function sanitizeEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event) return event;
  return {
    ...event,
    properties: stripHashRouteQueries(event.properties),
    $set: stripHashRouteQueries(event.$set),
    $set_once: stripHashRouteQueries(event.$set_once),
  };
}

export type AnalyticsEnv = {
  VITE_PUBLIC_POSTHOG_KEY?: string;
  VITE_PUBLIC_POSTHOG_HOST?: string;
};

export function analyticsConfig(env: AnalyticsEnv) {
  const token = env.VITE_PUBLIC_POSTHOG_KEY?.trim();
  if (!token) return null;
  return {
    token,
    options: {
      api_host: env.VITE_PUBLIC_POSTHOG_HOST?.trim() || DEFAULT_POSTHOG_HOST,
      defaults: "2026-08-30",
      person_profiles: "identified_only",
      persistence: "localStorage",
      // Routes live in the URL hash (`/#/oferty`): keep hashes in URLs and
      // count hash changes as pageviews (newer SDK defaults strip them).
      capture_pageview: { path: true, search: true, hash: true },
      disable_capture_url_hashes: false,
      capture_pageleave: true,
      autocapture: {
        dom_event_allowlist: ["click"],
        element_allowlist: ["a", "button"],
      },
      disable_session_recording: true,
      before_send: sanitizeEvent,
    } satisfies Partial<PostHogConfig>,
  };
}

export function initAnalytics(env: AnalyticsEnv = import.meta.env): boolean {
  const config = analyticsConfig(env);
  if (!config || typeof window === "undefined") return false;
  void import("posthog-js")
    .then(({ default: posthog }) => posthog.init(config.token, config.options))
    .catch(() => {
      // Analytics must never break the prototype (e.g. blocked by an ad blocker).
    });
  return true;
}
