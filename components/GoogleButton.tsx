"use client";
import { useState } from "react";
import { GoogleLogo } from "./GoogleLogo";
import { supabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { safeNext } from "@/lib/nav";

/**
 * Google sign-in via Supabase OAuth (PKCE). The user always gets the account chooser.
 * After Google, /auth/callback exchanges the code for a session and redirects to `next`.
 */
export function GoogleButton({ next = "/dashboard", label = "Continue with Google" }: { next?: string; label?: string }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const configured = isSupabaseConfigured();
  const go = async () => {
    setErr(""); setBusy(true);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(safeNext(next))}`, queryParams: { prompt: "select_account" } },
    });
    // On success the browser is redirected to Google, so we only get here on failure.
    if (error) { setBusy(false); setErr(/provider.*not enabled|unsupported provider/i.test(error.message) ? "Google sign-in is not enabled for this project yet. See GOOGLE_AUTH_GUIDE.md." : "Could not start Google sign-in. Please try again."); }
  };
  return (
    <div>
      <button type="button" onClick={go} disabled={!configured || busy} aria-busy={busy}
        title={configured ? undefined : "Google sign-in needs Supabase. Demo mode uses email only."}
        className="btn-ghost group w-full !py-2.5 transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:hover:translate-y-0 disabled:hover:shadow-none">
        {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" aria-hidden /> : <GoogleLogo />}
        {busy ? "Opening Google…" : label}
      </button>
      {!configured && <p className="mt-1.5 text-center text-[11px] muted">Available once Supabase and Google OAuth are configured.</p>}
      {err && <p role="alert" className="mt-2 text-sm text-red-600">{err}</p>}
    </div>
  );
}
