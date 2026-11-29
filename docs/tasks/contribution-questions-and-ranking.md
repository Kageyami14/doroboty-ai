# Contribution questions and recruiter ranking (I06 + I01)

Requested by Jan on 2026-11-16 after Supersprint week 2 (Second Brain: `3-Projects/doroboty-ai/supersprint/tydzien-2-ponowny-zakup/06-decision.md`).

## Intent

Recruiters cannot tell whom to start with when everyone has a high Match Score and similarly polished text (opportunity O04). Backtests on the case data (E01–E03) showed that the candidate's own description of what they did themselves, plus material from that work, predicts first-conversation continuation and survives the writing assistant; the old Match Score still adds information within groups. This task prototypes one flow:

1. **Candidate (I06):** after writing the answer, the candidate may open optional questions. The app detects which of five elements are missing from the candidate's own text (own scope, others' work, effect, out of scope, material) and asks only about those, quoting the candidate's text where possible. Answers are the candidate's words, previewed before sending and saved to the profile for reuse. Short encouragement, no obligation, no time limit.
2. **Recruiter (I01 + Match Score):** the candidate list is grouped. "Zacznij od tych osób" contains applications whose own text describes a concrete own contribution and work material; other applications follow. Within each group the existing Match Score orders the list. Each application shows one reason sentence built from the candidate's text.
3. **Measurement:** each application stores which questions were shown, which were answered and the group before/after answers. The instructor page shows totals.

## Rules agreed with Jan

- The signal is always computed from what the candidate wrote; answers can only improve it.
- Recruiters never see that questions were skipped.
- Candidates see encouragement, not obligation.
- Match Score is retained unchanged as the second criterion. No claim that it is computed from candidate text (E01c did not support that).

## Acceptance criteria

- Existing version-1 saves and imports remain valid (new fields optional); legacy draft test keeps one visible textbox while questions are collapsed.
- Questions are a native disclosure, collapsed by default, keyboard operable, written, skippable; only missing elements are asked; Lead roles get a decision/compromise effect question.
- Submitted application snapshot keeps answers and measurement; profile keeps the latest non-empty answers and prefills them for the next application.
- Employer list shows two labelled groups, order by group then Match Score, reason sentence per application; employer detail shows the contribution answers and reason.
- Instructor case page shows question usage totals.
- Unit tests for detection, questions and grouping; e2e covers the candidate disclosure and employer grouping.
- FEATURES.md updated; ./scripts/verify run and actual results reported.

## Limits

Detection uses simple Polish keyword rules, not a language model; it can misclassify free text (e.g., negations are handled only for sentences starting with "Nie"). Seeded personas and answers are synthetic. Prototype behavior does not show that recruiters will invite better or that employers will repurchase.

## Results (2026-11-16)

Implemented: `contribution.ts` (rules, questions, grouping), `contribution-questions.tsx` (disclosure), changes in `model.ts` (optional fields, submit/draft, seeds), `workspace.tsx` (apply form, grouped employer list), `application-record.tsx` (contribution answers, reason), `case.tsx` (metrics), CSS in `application.css`, `workspace.css`, `records.css`; FEATURES CAN-19, EMP-11, OPS-12.

Checks actually run (Node 22 environment; design-system kit check run with Node 24 via `npx node@24`):

- `format:check`, `lint`, `typecheck`: pass.
- `test` (Vitest): 6 files, 33 tests pass, including new `contribution.test.ts`.
- `design-system:check`: 67 kit files verified; kit check passes on Node 24.
- `verify:packet`: 120 baseline journeys verified.
- `build`: pass.
- `test:e2e` with system Google Chrome (Playwright Chromium not provisioned): 33 pass, 2 fail. The failing tests are both "…has the same local PDF in profile, application and employer detail"; they fail identically on the unmodified base because Google Chrome's built-in PDF viewer requests `chrome-extension://` URLs, which the test counts as external. Not caused by this change; re-run with provisioned Playwright Chromium.
- Legacy-draft keyboard test updated: the collapsed optional disclosure is now a tab stop between the answer and consent.
- Manual visual check (desktop 1440 px and mobile 375 px): grouped employer list, detail with "Wkład kandydata", apply form with disclosure, profile prefill and instructor metrics; no horizontal overflow, no console errors.

Not done: separate review pass by another agent or person; test with a real person.
