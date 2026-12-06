# Security

| Area | Implementation |
|---|---|
| Passwords | Supabase Auth (bcrypt hashing). Never stored or logged by the app. Min 8 chars enforced client and server (`/api/auth/register`). |
| Sessions | `@supabase/ssr` cookies, refreshed in middleware; server routes validate with `auth.getUser()` (verifies the JWT with Supabase). |
| Data isolation | Row Level Security on every table. User tables allow only `user_id = auth.uid()`; directory tables are read-only to signed-in users; consent history is insert/select only. CV bucket is private with per-user folders. |
| Demo-mode send restriction | `/api/test-send` ignores any client-chosen recipient, uses the session's verified email, rejects mismatch / multiple recipients / addresses in the founder directory, rate-limits 5/min. Logic in `lib/demoGuard.ts` (unit-tested). |
| Sign-up hardening | Server-side validation, disposable-domain blocklist (small curated list, extend as needed), IP rate limit, identical response for existing addresses (no enumeration), consent rows created by DB trigger. |
| Uploads | PDF only, 5 MB cap, `%PDF-` magic-byte check, stored privately. |
| Open redirects | `/auth/callback` only allows same-site relative `next` paths. |
| CSV | Export neutralises formula-injection prefixes; import rejects records without source URLs. |
| Headers | nosniff, frame deny, referrer policy, permissions policy (`next.config.mjs`). A CSP is set (self + Supabase only) but allows inline scripts; move to nonces for a stricter policy. HSTS and COOP are enabled. |
| Secrets | Service-role key is server-only (`lib/supabase/server.ts`), used for account deletion and seeding. |

## Known limitations
In-memory rate limiter (per instance); disposable list is not exhaustive; no CAPTCHA; no MFA; CV text extraction is best-effort; email verification does not prove mailbox existence; legal pages are templates needing review. RLS policies were written but **not yet exercised against a live Supabase project**: run `supabase/tests/rls_check.sql` (automated two-user check) before relying on them.
