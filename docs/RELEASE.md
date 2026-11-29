# Release, smoke test and incident runbook

Owner: Jan Kuć. Host: Netlify, Free plan (budget 0 zł). Audience: AIPH3 participants and reviewers (a few to a few dozen people). Data: synthetic only, stored in each viewer's browser. An outage is an inconvenience, not a loss of anyone's data. Decided by Jan on 29 Nov 2026.

## 1. Choose the version

- Release only a commit that is on `main` on GitHub (`Kageyami14/doroboty-ai`) with a green CI run. Record its short SHA in the Netlify deploy message or in the Circle post.
- `git status` must be clean. Uncommitted work cannot be reproduced and must not be published.

## 2. Check before publishing

1. `npm ci`
2. `./scripts/verify` on Node 24. Browser tests need a provisioned Playwright Chromium (`npx playwright install chromium` once per machine).
3. `npm run build`. The output is `dist/`.
4. Check that `dist/` contains only `index.html`, `assets/`, `company-logos/`, `cv/` and `case/baseline.csv`. Never upload the repository folder: it contains instructor material (`docs/source`) that must not be distributed.

## 3. Publish on Netlify

Netlify project `doroboty-ai-4jcy` (team "Jan Kuć's team") is connected to GitHub `Kageyami14/doroboty-ai` since 29 Nov 2026. Address: https://doroboty-ai-4jcy.netlify.app

- **Every push to `main` builds and publishes to production automatically.** Netlify runs `npm run build` on Node 24 (from `.nvmrc`) and publishes only `dist/`. A failed build never publishes; the previous version stays live.
- Pull requests get a Deploy Preview. Visibility: production is public, Deploy Previews are private to the Netlify team.
- To push a commit without deploying (for example docs only), put `[skip netlify]` in the commit message. It saves 15 credits.
- Check the result in Netlify → doroboty-ai-4jcy → Activity: the production deploy shows the commit SHA it was built from.
- Environment variables (Netlify → Project configuration → Environment variables, production context): `VITE_PUBLIC_POSTHOG_KEY` (PostHog project token, public by design) and optionally `VITE_PUBLIC_POSTHOG_HOST` (default `https://eu.i.posthog.com`; US projects use `https://us.i.posthog.com`). They are read at build time, so a change needs a new deploy. Without the token the build sends no analytics (FEATURES.md SYS-03). No secrets, redirects or `netlify.toml` are needed: the app is static and uses hash routes (`/#/...`). Build settings live in the Netlify UI.
- Netlify Drop (dragging `dist/`) is no longer the release path for this project.

Free plan budget (Netlify docs, checked 29 Nov 2026): 300 credits per month, hard cap. A successful production deploy costs 15 credits, bandwidth 20 credits per GB, web requests 2 credits per 10,000; rollbacks are free. When credits run out every project is paused ("Site not available") until the next cycle. `dist/` is about 15 MB (13 MB company logos), so keep production deploys (pushes to `main` without `[skip netlify]`) to about 10 per month and check Usage in Netlify before a course session.

## 4. Smoke test right after publishing (5–10 minutes)

Use a private/incognito window so you start from the baseline scenario.

1. The address opens over HTTPS and shows the homepage without errors.
2. A deep link such as `https://<project>.netlify.app/#/oferty` opens the listing directly after a refresh.
3. Choose Anna Kowalska, open an offer, submit an application with the consent checkbox.
4. Switch to Karolina Wiśniewska (BrightLabs) → Kandydaci, open the application and record a stage decision.
5. Refresh the page: the application and decision are still there.
6. Ustawienia → Eksportuj dane downloads a JSON file.
7. Repeat steps 1–3 on a phone or at 390 px browser width.

Roll back immediately if the page is blank, shows "Coś poszło nie tak" on a main screen, the application cannot be submitted, data disappears after refresh, or `docs/source` files are reachable at the address.

## 5. Roll back

Netlify → project → Deploys → open the previous successful production deploy → **Publish deploy**. This is instantaneous, does not rebuild and costs no credits. Publishing an older deploy may lock auto publishing: after the fix is pushed, check Deploys and unlock auto publishing if it is locked. Repeat the smoke test.

Data: viewers' browser saves stay in place. An older version reads newer saves but ignores fields it does not know (for example optional contribution answers) and drops them on the next save. Viewers who need them should export first.

## 6. When something breaks

1. Confirm: open the address in a private window and on a phone. Note the screen, action and browser.
2. Check Netlify: latest deploy status and Usage (paused because credits ran out?).
3. If the latest release caused it, roll back (section 5).
4. Post a short note in the prototype thread on Circle (AI Prototype Arena): what does not work, workaround, when it will be fixed. Participants report problems in the same thread.
5. For a single viewer's broken data: Ustawienia → Pobierz poprzedni zapis / Eksportuj dane, then Importuj dane or Resetuj scenariusz.
6. Fix locally, run section 2, publish, run section 4.

There is no remote error tracking or uptime alert yet; they are verified separately after the first deployment.
