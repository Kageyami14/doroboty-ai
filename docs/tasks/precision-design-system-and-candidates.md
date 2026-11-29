# Precyzja AI-native design system and employer "Kandydaci" screen

Requested by Jan on 2026-11-17 for the course task "Rozwiń DoRoboty.ai o wybrane rozwiązanie" (employer path). Jan chose the whole application to move from Poster People to his Precyzja AI-native direction (skill `doroboty-precision-ui`).

## Intent

- Apply Precyzja to the whole app through the host token layer and shared primitives, without a parallel component library; keep the Poster People kit immutable as provenance.
- Rebuild `/#/app/kandydaci` as the "Panel pracodawcy: Aplikacje" pattern so the test task can be done end to end: choose an offer, see the funnel, pick candidates from "Zacznij od tych osób", invite one.

## Acceptance criteria

- Dark tokens, Inter, radii 4/8/12/9999, weights 400/510/590, neutral light primary button, indigo selection/focus, category dots; no illustrations; Match Score as a neutral number "Match Score · ocena tekstów".
- Kandydaci: offer selector, funnel from local stage history, stage tabs, grouped list, candidate panel with reason, answer, contribution, Match Score explanation and actions (invite records review + invitation; reject asks for confirmation; open full record).
- Existing flows (publish → apply → employer decision, withdrawal, import/export/reset, PDF CVs, legacy drafts) keep working; tests updated only where they encoded Poster People values or the old employer list markup.
- Design documentation in `docs/design-system/PRECISION.md`; FEATURES and agent instructions updated.

## Results (2026-11-17)

Checks actually run in a Node 22 environment (kit checks with Node 24 via `npx node@24`):

- `format:check`, `lint`, `typecheck`, `test` (33 unit tests), `verify:packet`, `build`: pass.
- Design-system kit: 67 files verified, kit check passes.
- e2e with system Google Chrome: 33 pass, 2 fail — the same two PDF tests that fail on the unmodified base because Chrome's built-in PDF viewer requests `chrome-extension://` and `chrome://resources` URLs. Re-run with provisioned Playwright Chromium.
- Updated e2e: Match Score assertions (number instead of "84%"), dark background, two geometry tests rewritten to Precyzja invariants, employer flows use the new offer selector, rows and "Otwórz kartę"; the contribution test now also invites from the panel and checks the stage.
- Visual check at 1440 and 390 px of home, listing, offer, apply, person picker, profile, applications, employer overview/offers/candidates/detail and case page; no horizontal overflow, no page errors.

Deliberate deviations: no Match Score component bars (no component data in the scenario); workspace sidebar keeps its existing geometry; category colours and dark-only theme remain open decisions. Not done: separate review pass, test with a real person.

New dependency: `@fontsource-variable/inter` (bundled locally) — run `npm ci` once after pulling.
