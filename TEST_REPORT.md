# Test report (truthful)

Generated in a sandbox with **no network access**: dependencies could not be installed, so the Next.js app was **not built or run**.

| Check | Result |
|---|---|
| Unit tests (`node --test`, 11 tests: matching, weights, CSV, import/source rules, email ladder, template email, demo send guard, rate limiter, resume parser) | **13 / 13 pass** (adds redirect-safety, OAuth helpers, shared-connection and email-stage tests) |
| Strict `tsc` on `lib/*` pure modules + tests | **No errors** |
| `scripts/preflight.mjs` env validator (run here with good and bad env files) | **Behaves as designed** |
| `supabase/tests/rls_check.sql` | **Written, not run** (needs your Supabase project) |
| Dockerfile / docker-compose / CSP headers | **Written, not built or run** |
| Landing page animations, Google OAuth flow, all 69 TS/TSX files | **Syntax-parsed only (0 errors); not rendered, not run, no Google credentials available** |
| Toasts, command palette, skeletons, transitions, production-import guard | **Syntax-parsed (72 files, 0 errors); not rendered or run** |
| Review queue, ranked table, onboarding Q&A, workflow demo (new) | **Syntax-parsed (76 files, 0 errors); not rendered or run** |
| ESLint, `tsc` on full project, `next build` | **Not run**: you must run `npm run check` |
| Registration, login, email verification, password reset, Google OAuth | **Not run** (need a Supabase project) |
| CV upload / parse route | **Not run** (parser logic unit-tested on sample text only) |
| RLS isolation | **Not run**: policies written, untested against live DB |
| Ollama generation / Resend send | **Not run** |
| Responsive layout | **Not run** (Tailwind responsive classes used throughout) |

## Re-run on 2026-12-06 (this session, still no network)
`npm test`: 13/13 pass after the dataset update (10 startups, 14 founders). `npm install`, lint, typecheck of the full app and `next build` could not be run (no network), so **the app has still never been built or run in any session**.

## Importer hardening, 2026-12-07
`npm test`: **21/21 pass** (8 new: http(s)-only URLs incl. `javascript:` rejection, email-source rules, row limit, JSON import/orphans, shipped `startups.json` round-trip with 0 errors, file-type routing). The new preview/confirm UI on `/startups` is type-checked only; **not rendered or run**.

## Static full-app typecheck, 2026-12-07 (no node_modules)
`tsc` over all 72 app/component/lib files with strict mode: 1,674 diagnostics, **all traced to missing packages** (React, Next, Node, Supabase types not installed: missing-module, implicit-any, missing `children`/`key` typings, `process`/`Buffer`). No diagnostic pointed at a genuine logic or prop-contract bug, but this is **not** a substitute for `npm run check` with dependencies installed.

## Manual checklist to complete before submitting
1. `npm install && npm run check` and fix anything it reports.
2. Demo mode: onboarding -> discover -> founder page -> compose -> test-send (shows "simulated") -> outreach.
3. Supabase: register two accounts A and B; as B, confirm via the Supabase client that A's profile/drafts/outreach return no rows.
4. As A, POST `/api/test-send` with `to: ["someone@else.com"]` -> expect 403; with two recipients -> 403.
5. Upload a real text-based PDF CV; confirm every field is editable.
6. Resize to 375px, 768px, 1280px; toggle dark mode and reload (persists).
Update this file with real results.
