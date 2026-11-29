# Production readiness fixes

## Intent and acceptance

First readiness audit (29 Nov 2026, `docs/production-readiness.html`) found open preparation items. Jan chose Netlify Free (0 zł), owner Jan, reporting through the prototype thread on Circle, and asked to commit and push the current work.

- Replace a blank page after an unexpected render error with a recovery screen; log only error type/component stack; browser test with fault injection at desktop and 390 px.
- Name the reporting channel in Ustawienia → O prototypie.
- Document version choice, pre-release checks, Netlify publication, smoke test, rollback condition/procedure and incident steps in `docs/RELEASE.md`.
- Update FEATURES.md (CAN-17, SYS-12), run the full gate, commit and push.

## Validation

See the refreshed readiness report for evidence. No deployment was performed.
