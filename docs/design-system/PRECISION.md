# Precyzja AI-native — host design system for this fork

Decision: Jan (fork `Kageyami14/doroboty-ai`), 17 Nov 2026. Source: Jan's design skill `doroboty-precision-ui` (moodboard 16 Nov 2026, reference linear.app). This replaces Poster People as the visual direction of this fork. The Poster People kit remains byte-identical in `docs/design-system/agent-kit` as provenance; `npm run design-system:check` still verifies it, but it is no longer the visual target here.

Values marked [M] were measured on the reference page (not official tokens); [P] are DoRoboty.ai proposals that may change with a stated reason.

## Principles

1. Hierarchy comes from text brightness (primary → quaternary), not colour or size.
2. Colour means something: category (Build/Apply/Lead), status, conversion, selection, focus. Never decoration.
3. The primary button is light and neutral (#E5E5E6 on #08090A text), one per area.
4. Surfaces differ slightly (#08090A → #0F1011 → #161718 → #1C1C1D); borders are 1px white at 5–8% opacity; no heavy shadows.
5. Tool density inside panels (12–13px, 28–36px rows), generous space between sections.
6. Numbers are evidence: large number + short grey caption, only what the portal records.
7. Precision: only token values; radii 4 / 8 / 12 / 9999; weights 400 / 510 / 590.

## Tokens (implemented in `tokens.css`)

| Role                            | Token                                                    | Value                                              |
| ------------------------------- | -------------------------------------------------------- | -------------------------------------------------- |
| App / panel / raised / raised-2 | `--bg-app`, `--bg-panel`, `--bg-raised`, `--bg-raised-2` | #08090A, #0F1011, #161718, #1C1C1D [M]             |
| Hover / subtle                  | `--bg-hover`, `--bg-subtle`                              | rgba(255,255,255,.04 / .05) [M]                    |
| Text 1–4                        | `--text-primary`…`--text-quaternary`                     | #F7F8F8, #D0D6E0, #8A8F98, #62666D [M]             |
| Lines                           | `--line`, `--line-subtle`, `--line-column`               | rgba(255,255,255,.08), .05, #202122 [M]            |
| Selection / focus               | `--accent-indigo`                                        | #5E6AD2 [M]; link text `--accent-text` #8A93F0 [P] |
| States                          | `--success`, `--danger`, `--warning`                     | #27A644, #F34E52 [M], #F2C94C [P]                  |
| Primary button                  | `--btn-primary-bg`, `--btn-primary-text`                 | #E5E5E6, #08090A [M]                               |
| Categories                      | `--cat-build`, `--cat-apply`, `--cat-lead`               | #26B5CE, #A78BFA, #F0A35E [P]                      |

The legacy `--gui-*`, `--pp-*` and shadcn names are mapped to these values so existing components follow the new direction without parallel styles. Typography: Inter Variable (bundled, no network), H1 48/510, H2 24/510, object title 17–20/510, body 15/400, UI 13px, metadata 12px; negative tracking only from 15px.

## Components and patterns (implemented)

- Buttons (`src/components/ui/button.tsx`): primary light pill 40px; outline/secondary subtle pill; ghost tertiary text; destructive = subtle with danger text, always confirmed.
- Category label (`.category-label[data-category]`): 8px dot + name; selected category tab has a 2px underline in the category colour.
- Match Score (`match-score.tsx`): number + "Match Score · ocena tekstów", no %, no quality colour. Detail explains it does not predict a conversation outcome. Component bars are omitted because the scenario has no component scores (no invented data).
- Employer · Kandydaci (`employer-candidates.tsx`, `.candidates-*` in `src/app/precision.css`): offer selector → funnel of the offer (indigo conversion bars, results zone) → stage tabs → list (min 360px) + candidate panel (min 340px) with reason, answer, contribution, Match Score and actions.
- Applying (I06): optional contribution questions disclosure (`contribution-questions.tsx`).

## Open decisions

Dark only (no light reading theme); category colours untested with users; mobile checked at 390px in a browser, not on devices; the shared workspace sidebar and some legacy recipes still use their original geometry with Precyzja tokens.
