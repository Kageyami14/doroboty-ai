# PostHog product analytics

## Intent and acceptance

AIPH3 quest (29 Nov 2026): connect PostHog to the published prototype (https://doroboty-ai-4jcy.netlify.app) and see a production pageview and an autocaptured click in PostHog Activity → Live. Jan created the PostHog account; session recording stays off unless he decides otherwise.

- Add `posthog-js`; initialise it only when `VITE_PUBLIC_POSTHOG_KEY` is defined at build time (`VITE_PUBLIC_POSTHOG_HOST` optional, EU default). Local dev, tests and CI send nothing.
- Pageviews on hash-route changes; autocapture limited to clicks on `a`/`button`, so typed values, input changes and form submissions are never captured.
- Keep URL hashes and count hash changes as pageviews (SDK defaults since 2026-06-25 strip hashes); strip query strings after hash routes in `before_send`, because the job search writes typed text there.
- Exclude containers showing candidate details (`ph-no-capture`): employer candidate list/detail, recruiting record, CV attachment.
- Anonymous visitors only, session recording disabled in code.
- Disclose analytics on the privacy page; update FEATURES.md (SYS-03, OPS-11) and docs/RELEASE.md (Netlify environment variables).
- Netlify: set the two variables for the production context before pushing, so a single deploy carries the token.

## Validation

- `./scripts/verify` (full gate) on the change; unit test for the configuration; existing e2e journeys still assert no external requests in key-less builds.
- Local browser check against a build with a dummy token and mocked PostHog endpoints: `$pageview` with `#/oferty`, `$autocapture` for the "Szukaj" button, hash navigation pageview, typed search text absent from all payloads. Autocapture only starts once the project remote config returns `autocapture_opt_out: false`, i.e. the project setting must be on.
- After deploy: pageview and autocapture click from the production URL visible in PostHog Activity → Live.
