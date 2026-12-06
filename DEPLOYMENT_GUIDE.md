# Deployment guide (Vercel + Supabase + Cloudflare)

## GitHub
```bash
git init && git add . && git commit -m "Azeel Reach"
git branch -M main
git remote add origin https://github.com/<you>/azeel-reach.git
git push -u origin main
```
Create the empty repository on github.com first (public, so Proofr can read it). Run `npm install` first and commit `package-lock.json`. `.env*` is git-ignored; confirm no secrets are committed (`git log -p | grep -i service_role` should return nothing).

## Vercel
1. Import the repo at vercel.com/new (framework: Next.js, defaults are correct).
2. Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` (your production URL), optionally `RESEND_API_KEY`, `RESEND_FROM`. Leave `OLLAMA_URL` unset on Vercel unless you expose Ollama on a reachable host.
3. Deploy. Then add the production URL and `<url>/auth/callback` to Supabase redirect URLs, and update the Google OAuth consent settings if used.

## Cloudflare DNS (custom domain)
Add the domain in Vercel -> Settings -> Domains, then in Cloudflare create the records Vercel shows (typically `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`; **use the values Vercel displays**). Set proxy status to **DNS only** (grey cloud) while Vercel provisions TLS.

## Rate limiting note
`lib/rateLimit.ts` is in-memory per serverless instance. It deters casual abuse but is not a global limit; for production put Cloudflare rate-limiting rules in front or use Upstash/Redis.

## Docker / self-hosting
`docker compose up -d --build` runs the app (standalone Next output, non-root user, healthcheck) plus Ollama. `NEXT_PUBLIC_*` values are baked in at build time, so rebuild after changing them. Put a reverse proxy (Caddy/Nginx/Cloudflare) in front for TLS.

## Pre-submission checklist
Follow [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md) for the full list.

`npm run check` passes locally · Supabase migration applied · seed loaded · register, verify email, log in on the production URL · test-send reaches only your inbox · methodology published by link.
