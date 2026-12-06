# Google sign-in: complete setup guide

Azeel Reach uses **Supabase Auth with Google OAuth (PKCE)**. Google never sees your app's passwords and your server never sees Google tokens: Supabase handles the exchange, then `/auth/callback` turns the one-time `code` into a secure session cookie.

```
Browser -> Supabase /auth/v1/authorize -> Google account chooser -> Supabase /auth/v1/callback
        -> your /auth/callback?code=...&next=/dashboard -> session cookie set -> redirect to `next`
```

You must create the Google credentials yourself. Nothing here is pre-configured and no credentials are included.

## 1. Google Cloud Console
Google has been moving this area to "Google Auth Platform"; menu names differ slightly, the settings are the same.
1. Create (or pick) a project at console.cloud.google.com.
2. **Branding / OAuth consent screen:** app name `Azeel Reach`, support email, developer contact email. Add your production domain under **Authorized domains** (and `supabase.co` if prompted). Add links to your Privacy Policy (`https://YOUR_DOMAIN/privacy`) and Terms (`https://YOUR_DOMAIN/terms`).
3. **Audience:** choose *External*. While the status is **Testing**, only the **test users** you list can sign in, so add your own Gmail and any reviewers. Move to **In production** when ready (basic scopes only: no Google verification review is normally required for `openid`, `email`, `profile`).
4. **Data access / Scopes:** keep only `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`. Do not request more.
5. **Clients -> Create client (Credentials -> Create credentials -> OAuth client ID):** type **Web application**.
   - **Authorized JavaScript origins:** `https://YOUR_DOMAIN` and, for local work, `http://localhost:3000`.
   - **Authorized redirect URIs:** `https://<YOUR-SUPABASE-REF>.supabase.co/auth/v1/callback` (copy it from Supabase, step 2). This is Supabase's URL, **not** your app's.
6. Copy the **Client ID** and **Client secret**.

## 2. Supabase
1. Authentication -> Providers -> **Google** -> enable, paste Client ID and Client secret, save. The page displays the exact callback URL to use in Google step 5.
2. Authentication -> **URL Configuration:**
   - Site URL: `https://YOUR_DOMAIN`
   - Redirect URLs: `https://YOUR_DOMAIN/auth/callback`, `http://localhost:3000/auth/callback`, and (for Vercel previews, optional) `https://*-YOUR-TEAM.vercel.app/auth/callback`.
3. Leave **Confirm email** on for email/password. Google accounts arrive with a verified email, which is what lets them use test-send.

## 3. Environment
`.env.local` needs only the normal Supabase values (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`). **Do not put the Google client secret in the app's env**: it lives only in Supabase.

## 4. What the app does for you
- Always shows Google's account chooser (`prompt=select_account`), so shared computers are safe.
- Returns users to the page they were trying to open (`?next=`), validated against open redirects (unit-tested in `lib/nav.ts`).
- Handles cancellation and failures with readable messages (`access_denied`, callback errors, provider disabled).
- Creates the profile and consent rows via the database trigger, pre-filling the name from Google.
- Shows the Google profile photo (HTTPS `googleusercontent.com` only; allowed by the CSP).
- Without Supabase (local demo mode) the button is disabled with an explanation; email demo login still works.

## 5. Account linking
If someone first registers with email/password and later signs in with Google using the **same verified email**, Supabase links them to one user. Unverified email accounts are not auto-linked. Review Supabase's current "manual linking" settings if you want stricter behaviour.

## 6. Test it (tick only what you saw working)
- [ ] Sign in with Google from `/login`; land on onboarding (new user) or dashboard (returning).
- [ ] Open `/outreach` while signed out -> login -> Google -> back on `/outreach`.
- [ ] Cancel on the Google screen -> back on `/login` with "Google sign-in was cancelled."
- [ ] Profile menu shows your photo; Sign out works; account deletion works.
- [ ] Test-send works for the Google account (verified email).

## Troubleshooting
| Symptom | Cause / fix |
|---|---|
| `Error 400: redirect_uri_mismatch` | The URI in Google must equal Supabase's callback exactly: `https://<ref>.supabase.co/auth/v1/callback`. Check https, no trailing slash. |
| `Access blocked: app has not completed verification` / `403 access_denied` | Consent screen is in *Testing*: add the account as a test user or publish the app. |
| Redirects to `localhost` after production login | Supabase Site URL or Redirect URLs missing your production domain. |
| Back on `/login?error=callback` | The code exchange failed: stale/duplicate callback, wrong Supabase URL/anon key, or redirect URL not allow-listed. Retry from a fresh tab. |
| "Google sign-in is not enabled for this project" | Provider toggle is off in Supabase. |
| Photo not showing | Ad-blockers or a custom CSP edit; `img-src` must include `https://*.googleusercontent.com`. |
| Works locally, fails on Vercel | `NEXT_PUBLIC_*` vars missing in Vercel, or you did not redeploy after adding them. |
