import { describe, expect, it } from "vitest";
import {
  analyticsConfig,
  DEFAULT_POSTHOG_HOST,
  sanitizeEvent,
  stripHashRouteQueries,
} from "./analytics";

describe("analyticsConfig", () => {
  it("stays disabled without a project token", () => {
    expect(analyticsConfig({})).toBeNull();
    expect(analyticsConfig({ VITE_PUBLIC_POSTHOG_KEY: "   " })).toBeNull();
  });

  it("uses the EU host by default and the configured host when set", () => {
    expect(analyticsConfig({ VITE_PUBLIC_POSTHOG_KEY: "phc_test" })?.options.api_host).toBe(
      DEFAULT_POSTHOG_HOST,
    );
    expect(
      analyticsConfig({
        VITE_PUBLIC_POSTHOG_KEY: "phc_test",
        VITE_PUBLIC_POSTHOG_HOST: "https://us.i.posthog.com",
      })?.options.api_host,
    ).toBe("https://us.i.posthog.com");
  });

  it("limits autocapture to link and button clicks and keeps recording off", () => {
    const options = analyticsConfig({ VITE_PUBLIC_POSTHOG_KEY: "phc_test" })!.options;
    expect(options.autocapture).toEqual({
      dom_event_allowlist: ["click"],
      element_allowlist: ["a", "button"],
    });
    expect(options.disable_session_recording).toBe(true);
    expect(options.person_profiles).toBe("identified_only");
  });

  it("tracks hash routes as separate pageviews", () => {
    const options = analyticsConfig({ VITE_PUBLIC_POSTHOG_KEY: "phc_test" })!.options;
    expect(options.capture_pageview).toEqual({ path: true, search: true, hash: true });
    expect(options.disable_capture_url_hashes).toBe(false);
  });
});

describe("stripHashRouteQueries", () => {
  it("removes typed search text from hash route URLs everywhere in an event", () => {
    const url = "https://example.netlify.app/#/oferty?query=moje+imie&kategoria=build";
    expect(stripHashRouteQueries(url)).toBe("https://example.netlify.app/#/oferty");
    const event = sanitizeEvent({
      uuid: "1",
      event: "$autocapture",
      properties: {
        $current_url: url,
        $elements: [{ attr__href: "#/oferty?query=tajne" }],
        $elements_chain: 'a:attr__href="#/oferty?query=tajne"',
        $screen_height: 800,
      },
      $set: { $current_url: url },
    })!;
    expect(JSON.stringify(event)).not.toContain("query=");
    expect(event.properties.$current_url).toBe("https://example.netlify.app/#/oferty");
    expect(event.properties.$screen_height).toBe(800);
  });

  it("keeps URLs without hash queries unchanged", () => {
    expect(stripHashRouteQueries("https://example.netlify.app/#/metodologia")).toBe(
      "https://example.netlify.app/#/metodologia",
    );
    expect(sanitizeEvent(null)).toBeNull();
  });
});
