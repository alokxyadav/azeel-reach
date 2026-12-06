"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function Forgot() {
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false);
  if (!isSupabaseConfigured()) return <p className="mx-auto max-w-sm text-sm muted">Password reset needs Supabase Auth. In local demo mode there are no passwords.</p>;
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold">Reset password</h1>
      {sent ? <p className="mt-3 text-sm muted">If an account exists for that address, a reset link is on its way.</p> : (
        <form className="mt-4 space-y-3" onSubmit={async (e) => { e.preventDefault(); await supabaseBrowser().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/reset-password` }); setSent(true); }}>
          <label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn-primary w-full">Send reset link</button>
        </form>)}
    </div>
  );
}
