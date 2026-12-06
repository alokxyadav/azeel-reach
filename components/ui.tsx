"use client";
import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { EmailStatus, Verification } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/emailVerify";

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (<div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{sub && <p className="mt-1 text-sm muted">{sub}</p>}</div>{action}</div>);
}
export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (<div className="card flex flex-col items-center gap-2 p-10 text-center"><p className="font-medium">{title}</p>{hint && <p className="max-w-md text-sm muted">{hint}</p>}{action}</div>);
}
const VLABEL: Record<Verification, string> = { verified: "Verified", public: "Publicly listed", inferred: "Inferred", unverified: "Unverified" };
export function VerifBadge({ v }: { v: Verification }) {
  return <span className={v === "verified" || v === "public" ? "chip-green" : "chip"} title="How well this record is backed by its source">{VLABEL[v]}</span>;
}
export function EmailBadge({ s }: { s: EmailStatus }) {
  return <span className={s === "publicly_listed" || s === "third_party" ? "chip-green" : "chip"} title="Syntax/MX checks never prove a mailbox exists">{STATUS_LABEL[s]}</span>;
}
export function ScoreRing({ score }: { score: number }) {
  const r = 18, c = 2 * Math.PI * r;
  return (
    <div className="relative h-12 w-12 shrink-0" title="Relevance score (0-100). Not a probability of being hired." aria-label={`Relevance ${score} out of 100`}>
      <svg viewBox="0 0 44 44" className="-rotate-90"><circle cx="22" cy="22" r={r} fill="none" stroke="currentColor" className="text-line dark:text-white/10" strokeWidth="4" />
        <circle cx="22" cy="22" r={r} fill="none" stroke="#16A36A" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (score / 100) * c} /></svg>
      <span className="absolute inset-0 grid place-items-center text-xs font-semibold">{score}</span>
    </div>
  );
}
export function TagInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [t, setT] = useState("");
  const add = () => { const v = t.trim(); if (v && !value.some((x) => x.toLowerCase() === v.toLowerCase())) onChange([...value, v]); setT(""); };
  return (
    <div className="input flex flex-wrap items-center gap-1.5">
      {value.map((v) => (<span key={v} className="chip-green">{v}<button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}><X size={12} /></button></span>))}
      <input value={t} onChange={(e) => setT(e.target.value)} placeholder={placeholder ?? "Type and press Enter"} className="min-w-[8rem] flex-1 bg-transparent outline-none"
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } else if (e.key === "Backspace" && !t && value.length) onChange(value.slice(0, -1)); }} onBlur={add} />
    </div>
  );
}
export function DemoBanner() {
  return (<div className="mb-6 rounded-xl border border-brand/30 bg-brand-light px-4 py-2 text-xs text-brand-dark dark:bg-brand/10 dark:text-brand">
    <strong>Assignment demo mode:</strong> emails are never sent to founders. Test-sends go only to your own verified address, enforced on the server.</div>);
}

/** Bar that animates from 0 to value on mount. */
export function ProgressBar({ value, thin = false }: { value: number; thin?: boolean }) {
  const [w, setW] = useState(0);
  useEffect(() => { const id = setTimeout(() => setW(Math.max(0, Math.min(100, value))), 80); return () => clearTimeout(id); }, [value]);
  return (<div className={`${thin ? "h-1.5" : "h-2.5"} overflow-hidden rounded-full bg-line dark:bg-white/10`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
    <div className="h-full rounded-full bg-gradient-to-r from-brand to-emerald-400 transition-[width] duration-1000 ease-out" style={{ width: `${w}%` }} /></div>);
}
export function PageSkeleton() {
  return (<div className="space-y-4" role="status" aria-label="Loading"><div className="skeleton h-8 w-48" /><div className="skeleton h-4 w-80 max-w-full" />
    <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">{[0, 1, 2, 3].map((k) => <div key={k} className="skeleton h-20" />)}</div>
    <div className="grid gap-3 pt-2 md:grid-cols-2">{[0, 1, 2, 3].map((k) => <div key={k} className="skeleton h-32" />)}</div></div>);
}
