"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { GoogleButton } from "@/components/GoogleButton";
import { useApp } from "@/components/AppProvider";
import { supabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { oauthMessage, safeNext } from "@/lib/nav";

function Form() {
  const router = useRouter(); const sp = useSearchParams(); const { user, demoLogin } = useApp(); const configured = isSupabaseConfigured();
  const next = safeNext(sp.get("next"));
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [name, setName] = useState("");
  const [err, setErr] = useState(oauthMessage(sp.get("error"))); const [busy, setBusy] = useState(false);
  useEffect(() => { if (user) router.replace(next); }, [user, router, next]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    if (!configured) { demoLogin(name || email.split("@")[0], email); setBusy(false); return; }
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email, password: pw });
    setBusy(false); if (error) setErr(error.message === "Email not confirmed" ? "Please verify your email first (check your inbox)." : "Invalid email or password.");
  };
  return (
    <div className="grid min-h-[70vh] items-center gap-10 lg:grid-cols-2">
      <div className="hidden lg:block">
        <h2 className="text-3xl font-semibold tracking-tight">Reach founders with <span className="text-brand">intent</span>, not volume.</h2>
        <ul className="mt-6 space-y-3 text-sm muted">{["Sourced startup records, never guessed emails", "Explainable matches from your real profile", "Review every draft. Test-send to yourself only"].map((t, i) => (
          <li key={t} className="flex items-center gap-3 animate-fade-up" style={{ animationDelay: `${i * 120}ms` }}><span className="grid h-5 w-5 place-items-center rounded-full bg-brand-light text-xs text-brand-dark dark:bg-brand/15 dark:text-brand">✓</span>{t}</li>))}</ul>
      </div>
      <div className="mx-auto w-full max-w-sm animate-fade-up">
        <h1 className="text-2xl font-semibold">{configured ? "Welcome back" : "Try Azeel Reach"}</h1>
        {!configured && <p className="mt-2 rounded-xl bg-brand-light p-3 text-xs text-brand-dark dark:bg-brand/10 dark:text-brand"><strong>Local demo mode.</strong> Supabase is not configured, so your data stays in this browser. Enter any name and email to continue.</p>}
        <div className="mt-5"><GoogleButton next={next} /></div>
        <div className="my-4 flex items-center gap-3 text-xs muted"><span className="h-px flex-1 bg-line dark:bg-white/10" />or continue with email<span className="h-px flex-1 bg-line dark:bg-white/10" /></div>
        <form onSubmit={submit} className="space-y-3">
          {!configured && <div><label className="label" htmlFor="n">Full name</label><input id="n" className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>}
          <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></div>
          {configured && <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={8} autoComplete="current-password" /></div>}
          {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : configured ? "Log in" : "Continue in demo mode"}</button>
        </form>
        {configured && <p className="mt-4 flex justify-between text-sm"><Link href="/forgot-password" className="text-brand-dark hover:underline">Forgot password?</Link><Link href="/register" className="text-brand-dark hover:underline">Create account</Link></p>}
      </div>
    </div>
  );
}
export default function Login() { return <Suspense><Form /></Suspense>; }
