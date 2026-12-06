# Azeel Reach

**Find the right startups. Reach the right people.** An AI-powered startup discovery and personalised career outreach platform by Azeel Technologies, built for the Proofr founding full-stack internship assignment.

## What it does
1. Onboarding: personal details, optional CV upload (PDF parsed, every field editable), background, preferences.
2. A sourced Indian startup + founder directory with per-record source URLs, dates and verification levels; CSV import/export.
3. Explainable matching (adjustable weights): why the startup, why the founder, which skills/projects overlap. Scores are relevance, never hiring odds.
4. Personalised email drafts via Ollama (open-source) with a deterministic template fallback. Edit, shorten, change tone, copy, save.
5. **Assignment demo mode:** no email to real founders. The server only ever test-sends to the signed-in user's own verified address.
6. Outreach tracker with manual statuses, notes, follow-up dates and an activity log. No fake opens or delivery claims.

## Workflow
CV + a few personal questions -> ranked founders with a **Connection** column -> batch-generated drafts you review one by one -> test-send to yourself -> pipeline tracking. See [MAPPED_WORKFLOW.md](MAPPED_WORKFLOW.md) for how this relates to the reference product and what was deliberately not copied.

## Experience layer
Animated landing page and live demo card, page-transition entrances, staggered card lists, animated progress bars and counters, skeleton loaders, toast notifications, a Ctrl/Cmd+K command palette (founders, startups, pages), bookmark micro-interactions and dark mode. All motion respects `prefers-reduced-motion`.

## Honest status
See [TEST_REPORT.md](TEST_REPORT.md). The matching, email, CSV, verification-ladder, demo-guard, rate-limit and resume-parsing logic is unit-tested (13 tests passing) and type-checked. The Next.js UI, Supabase integration and API routes were written but **not built or run** in the environment that generated this repo (no network). Run `npm run check` locally before submitting.
The bundled data is a **10-company unverified starter sample**, not a researched database. See [DATABASE_SOURCES.md](DATABASE_SOURCES.md).

## Quick start (local demo mode, no accounts needed)
```bash
npm install
cp .env.example .env.local   # leave Supabase blank for demo mode
npm run dev                  # http://localhost:3000 , choose "Continue in demo mode"
```
Full setup with Supabase, Google OAuth, Ollama: [SETUP_GUIDE.md](SETUP_GUIDE.md). Deploy: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md). Launch runbook: [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md). Google sign-in: [GOOGLE_AUTH_GUIDE.md](GOOGLE_AUTH_GUIDE.md).

**Docker (self-host):** `cp .env.example .env && docker compose up -d --build`, then `docker compose exec ollama ollama pull llama3.2:3b`. Health: `/api/health`.

## Scripts
`npm run dev | build | start | lint | typecheck | test | seed | preflight | preflight:prod | audit:prod | check`

## Structure
`app/` pages and API routes · `components/` UI · `lib/` pure logic (matching, emailGen, csv, directory, emailVerify, demoGuard, resume) · `supabase/migrations/` schema + RLS · `data/` seed + CSV template · `tests/` unit tests · `scripts/seed.ts` Supabase loader.
