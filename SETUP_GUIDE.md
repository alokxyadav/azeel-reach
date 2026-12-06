# Setup guide

Requirements: Node 22.6+ (20.9+ works for the app; `npm test` and `npm run seed` use Node's TypeScript stripping and need 22.6+), a free Supabase account (optional), Ollama (optional).

## 1. Install and run in demo mode
```bash
npm install && cp .env.example .env.local && npm run dev
```
With Supabase variables blank, login becomes "Continue in demo mode": data is stored in your browser's localStorage, the directory is the bundled seed, and test-send is simulated (nothing is emailed).

## 2. Supabase
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/migrations/0001_init.sql` (tables, indexes, RLS, signup trigger, private `resumes` bucket), **then** `0002_connections.sql` (shared-connection fields).
3. Settings -> API: copy the Project URL and `anon` key into `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Copy the `service_role` key into `SUPABASE_SERVICE_ROLE_KEY` (server only, never commit).
4. Authentication -> Providers -> Email: enable, and turn **Confirm email ON**. Authentication -> URL Configuration: Site URL `http://localhost:3000`; add redirect URLs `http://localhost:3000/auth/callback` and your production URL + `/auth/callback`.
5. Load data: `set -a; source .env.local; set +a; npm run seed` (or `npm run seed` with the variables exported), optionally with a CSV path.

## 3. Google OAuth (you must create the credentials). Full walkthrough: GOOGLE_AUTH_GUIDE.md
1. Google Cloud Console -> APIs & Services -> OAuth consent screen (External), then Credentials -> Create OAuth client ID (Web).
2. Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. Supabase -> Authentication -> Providers -> Google: paste Client ID and Secret, enable.
Without this, the Google button shows a configuration message; email sign-in still works.

## 4. Ollama (optional)
```bash
ollama pull llama3.2:3b && ollama serve
```
Set `OLLAMA_URL=http://localhost:11434` (already the default in `.env.example`). If unreachable (or on Vercel, where localhost is not available) the template fallback is used automatically.

## 5. Test-send provider (optional)
Create a free Resend account, set `RESEND_API_KEY`. Resend's default sender can only deliver to the account owner's address until you verify a domain, which suits the "send only to yourself" rule. Without a key, test sends are simulated and labelled so.

## 6. Verify
```bash
npm run preflight   # checks your env values
npm run check       # preflight + lint + typecheck + tests + production build
```
In Supabase's SQL editor, run `supabase/tests/rls_check.sql`; it must print `RLS CHECK PASSED`.
Then walk through the manual checklist in TEST_REPORT.md.

## Troubleshooting
- *Blank directory after login:* run the seed; with Supabase configured but empty tables the app falls back to the bundled sample.
- *"Email not confirmed":* click the verification link or disable Confirm email for local testing.
- *PDF shows "No selectable text":* scanned CVs need OCR (not included); fill fields manually.
- *`pdf-parse` build error:* keep `serverExternalPackages: ["pdf-parse"]` in `next.config.mjs`.
