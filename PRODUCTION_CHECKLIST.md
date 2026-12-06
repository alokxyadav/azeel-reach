# Production checklist and runbook

Work top to bottom. Tick only what you actually verified.

## A. Before first deploy
- [ ] `npm install` then commit the generated `package-lock.json` (reproducible builds, CI uses `npm ci`).
- [ ] `npm run check` passes (preflight, lint, typecheck, tests, build). Fix anything it reports.
- [ ] Supabase: migrations `0001_init.sql` then `0002_connections.sql` applied; **`supabase/tests/rls_check.sql` prints `RLS CHECK PASSED`**.
- [ ] Google OAuth configured and every box in GOOGLE_AUTH_GUIDE.md section 6 ticked (consent screen set to *In production*).
- [ ] Auth: Confirm email ON; Site URL and redirect URLs set to the production domain; Google OAuth credentials added (optional).
- [ ] Auth rate limits reviewed in Supabase Dashboard -> Authentication -> Rate Limits.
- [ ] Custom SMTP configured in Supabase (default mailer is heavily rate-limited and not for production).
- [ ] Directory seeded with **researched** records (`npm run seed -- your.csv`); source log updated in DATABASE_SOURCES.md.
- [ ] `node scripts/preflight.mjs --file <your prod env file> --strict` shows 0 failures.

## B. Deploy (Vercel)
- [ ] Env vars set for Production (see `.env.example`). `SUPABASE_SERVICE_ROLE_KEY` marked Sensitive.
- [ ] Choose a function region near users (e.g. Mumbai `bom1`) in Vercel project settings.
- [ ] Domain added; Cloudflare DNS set to DNS-only for the Vercel records.
- [ ] `GET /api/health` returns `{"ok":true,"mode":"production"}`.

## C. Smoke test on the live URL
- [ ] Register new account, verify email, log in, finish onboarding, upload a PDF CV.
- [ ] Discover shows ranked founders; founder page shows sources and score breakdown.
- [ ] Compose -> generate -> edit -> save draft -> test-send arrives only in your inbox (or says "simulated").
- [ ] `POST /api/test-send` with another recipient returns 403.
- [ ] Delete the test account; confirm rows are gone.
- [ ] Response headers include CSP and HSTS (browser dev tools -> Network).

## D. Operate
- **Uptime:** point UptimeRobot/Better Stack at `/api/health` (1-5 min).
- **Errors:** Vercel logs + Supabase logs; add Sentry if you need alerting (not included).
- **Backups:** Supabase free tier has no point-in-time recovery; export with `pg_dump` on a schedule or use a paid plan before holding real user data.
- **Secrets rotation:** rotate the service-role key in Supabase, update Vercel, redeploy.
- **Rollback:** Vercel -> Deployments -> promote the previous deployment. Migrations: add forward-only `0002_*.sql` files; never edit applied ones.
- **Dependencies:** Dependabot PRs weekly; run `npm run audit:prod`.
- **Abuse:** tighten `lib/rateLimit.ts` limits or add Cloudflare rate-limiting rules; review `outreach_events` for odd volume.
- **Data requests:** record removal/correction requests for founders at hello@azeel.tech and delete the record via the service role.

## E. Known gaps (do not claim otherwise)
No automated browser tests, no Sentry/alerting, in-memory rate limiter, CSP allows inline scripts, directory is only as good as your research, legal pages are templates.
