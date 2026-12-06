"use client";
import Link from "next/link";
import { useState } from "react";
import { GoogleButton } from "@/components/GoogleButton";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function Register() {
  const configured = isSupabaseConfigured();
  const [f, setF] = useState({ name: "", email: "", password: "", accepted: false });
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json(); setBusy(false);
    if (!r.ok) setErr(j.error ?? "Sign-up failed"); else setMsg(j.message);
  };
  if (!configured) return <div className="mx-auto max-w-sm"><h1 className="text-2xl font-semibold">Create account</h1><p className="mt-3 text-sm muted">Supabase is not configured, so registration is replaced by local demo mode. <Link className="text-brand-dark underline" href="/login">Continue in demo mode</Link>.</p></div>;
  if (msg) return <div className="mx-auto max-w-sm"><h1 className="text-2xl font-semibold">Verify your email</h1><p className="mt-3 text-sm muted">{msg}</p></div>;
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <div className="mt-5"><GoogleButton label="Sign up with Google" /></div>
      <div className="my-4 flex items-center gap-3 text-xs muted"><span className="h-px flex-1 bg-line dark:bg-white/10" />or sign up with email<span className="h-px flex-1 bg-line dark:bg-white/10" /></div>
      <form onSubmit={submit} className="space-y-3">
        <div><label className="label" htmlFor="n">Full name</label><input id="n" className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="input" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="p">Password (min. 8 characters)</label><input id="p" type="password" minLength={8} className="input" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <label className="flex items-start gap-2 text-xs muted"><input type="checkbox" checked={f.accepted} onChange={(e) => setF({ ...f, accepted: e.target.checked })} className="mt-0.5" required />
          <span>I accept the <Link href="/terms" className="underline">Terms of Service</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.</span></label>
        {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
      </form>
      <p className="mt-4 text-sm muted">Already registered? <Link className="text-brand-dark hover:underline" href="/login">Log in</Link></p>
    </div>
  );
}
