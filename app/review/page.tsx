"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Send, SkipForward, Sparkles } from "lucide-react";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { useToast } from "@/components/Toast";
import { DemoBanner, Empty, PageHead, ProgressBar } from "@/components/ui";
import { scoreMatch } from "@/lib/matching";
import { uid } from "@/lib/repo";
import type { EmailDraft } from "@/lib/types";

function Review() {
  const { data, directory, saveDraft, setOutreach, user } = useApp(); const toast = useToast();
  const fm = useMemo(() => new Map(directory.founders.map((f) => [f.id, f])), [directory]);
  const sm = useMemo(() => new Map(directory.startups.map((s) => [s.id, s])), [directory]);
  const people = data.saved.map((id) => fm.get(id)).filter((f): f is NonNullable<typeof f> => !!f);
  const missing = people.filter((f) => !data.drafts.some((d) => d.founder_id === f.id));
  const [run, setRun] = useState<{ on: boolean; done: number; total: number }>({ on: false, done: 0, total: 0 }); const cancel = useRef(false);
  const [sel, setSel] = useState<string | null>(null); const [subject, setSubject] = useState(""); const [body, setBody] = useState(""); const [msg, setMsg] = useState("");

  const current = people.find((f) => f.id === sel) ?? people.find((f) => data.drafts.some((d) => d.founder_id === f.id)) ?? null;
  const draft = current ? data.drafts.find((d) => d.founder_id === current.id) : undefined;
  useEffect(() => { setSubject(draft?.subject ?? ""); setBody(draft?.body ?? ""); setMsg(""); }, [draft?.id, current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const generateAll = async () => {
    cancel.current = false; setRun({ on: true, done: 0, total: missing.length });
    let done = 0;
    for (const f of missing) {
      if (cancel.current) break;
      const s = sm.get(f.startup_id); if (!s) continue; const m = scoreMatch(data.profile, s, f);
      const r = await fetch("/api/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ profile: data.profile, startup: s, founder: f,
        options: { opportunity: data.profile.preferences.opportunity_types[0] ?? "Internship", tone: "professional", stage: "first", connection: m.connections[0], matchedSkills: m.overlapping_skills, relevantProjects: m.relevant_projects } }) });
      if (r.status === 429) { toast("Rate limit reached. Wait a minute, then generate the rest.", "info"); break; }
      if (!r.ok) { toast("A draft failed to generate; skipping.", "error"); continue; }
      const j = await r.json();
      await saveDraft({ id: uid(), founder_id: f.id, opportunity_type: data.profile.preferences.opportunity_types[0] ?? "Internship", tone: "professional", subject: j.subject, body: j.body, engine: j.engine, status: "draft", updated_at: new Date().toISOString() });
      done++; setRun({ on: true, done, total: missing.length });
    }
    setRun((x) => ({ ...x, on: false })); if (!cancel.current) toast(`${done} draft${done === 1 ? "" : "s"} ready for review`);
  };

  const mk = (status: EmailDraft["status"]): EmailDraft => ({ ...(draft as EmailDraft), subject, body, status, engine: draft && body === draft.body ? draft.engine : "manual", updated_at: new Date().toISOString() });
  const next = () => { const i = people.findIndex((f) => f.id === current?.id); const n = people.slice(i + 1).find((f) => data.drafts.some((d) => d.founder_id === f.id)); if (n) setSel(n.id); };
  const testSend = async () => {
    const r = await fetch("/api/test-send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subject, body, demoEmail: user?.demo ? user.email : undefined }) });
    const j = await r.json();
    if (!r.ok) { setMsg(j.error ?? "Blocked"); return toast(j.error ?? "Blocked", "error"); }
    await saveDraft(mk("test_sent")); await setOutreach(current!.id, { status: "Test sent" }, { kind: "test_sent", detail: j.status === "simulated" ? "Test send (simulated)" : "Test send accepted by provider" });
    setMsg(j.note); toast(j.status === "simulated" ? "Test send simulated (nothing emailed)" : "Test email accepted by provider");
  };

  if (people.length === 0) return (<><PageHead title="Review" /><Empty title="Save founders to review drafts" hint="Save the people you want to contact from Discover, then generate all drafts here in one go." action={<Link href="/discover" className="btn-primary">Go to Discover</Link>} /></>);
  const m = current && sm.get(current.startup_id) ? scoreMatch(data.profile, sm.get(current.startup_id)!, current) : null; const s = current ? sm.get(current.startup_id) : undefined;
  return (
    <>
      <PageHead title="Review" sub="Generate drafts for everyone you saved, then read, edit and approve each one. Nothing is ever sent to a founder." />
      <DemoBanner />
      {missing.length > 0 && (
        <div className="card mb-5 flex flex-wrap items-center gap-4 p-4">
          <div className="min-w-0 flex-1">{run.on ? (<><p className="mb-2 text-sm font-medium">Your emails are generating… {run.done} of {run.total}</p><ProgressBar value={run.total ? (run.done / run.total) * 100 : 0} thin /></>)
            : <p className="text-sm"><strong>{missing.length}</strong> saved founder{missing.length > 1 ? "s have" : " has"} no draft yet.</p>}</div>
          {run.on ? <button className="btn-ghost" onClick={() => { cancel.current = true; }}>Cancel generation</button>
            : <button className="btn-primary" onClick={generateAll}><Sparkles size={14} /> Generate {missing.length} draft{missing.length > 1 ? "s" : ""}</button>}
        </div>)}
      <div className="grid gap-5 lg:grid-cols-12">
        <ul className="card max-h-[32rem] divide-y divide-line overflow-y-auto lg:col-span-3 dark:divide-white/10" aria-label="People">
          {people.map((f) => { const d = data.drafts.find((x) => x.founder_id === f.id); return (
            <li key={f.id}><button onClick={() => setSel(f.id)} className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm transition ${current?.id === f.id ? "bg-brand-light dark:bg-brand/15" : "hover:bg-brand-light/50 dark:hover:bg-white/5"}`}>
              <span className="min-w-0"><span className="block truncate font-medium">{f.name}</span><span className="block truncate text-xs muted">{sm.get(f.startup_id)?.name}</span></span>
              <span className="shrink-0 text-xs">{!d ? (run.on ? <Loader2 size={13} className="animate-spin muted" /> : <span className="muted">no draft</span>) : d.status === "draft" ? <span className="chip">draft</span> : <span className="chip-green"><Check size={11} />{d.status === "test_sent" ? "tested" : "approved"}</span>}</span></button></li>); })}
        </ul>
        {current && draft ? (
          <div className="card animate-fade-up space-y-3 p-5 lg:col-span-5" key={current.id}>
            <div><label className="label" htmlFor="rs">Subject</label><input id="rs" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
            <div><label className="label" htmlFor="rb">Email</label><textarea id="rb" className="input min-h-64 text-[13px] leading-relaxed" value={body} onChange={(e) => setBody(e.target.value)} /></div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-ghost" onClick={async () => { await saveDraft(mk("draft")); toast("Draft saved"); }}>Save</button>
              <button className="btn-primary" onClick={async () => { await saveDraft(mk("reviewed")); toast("Approved"); next(); }}><Check size={14} /> Approve</button>
              <button className="btn-ghost" onClick={testSend}><Send size={14} /> Test-send to me</button>
              <button className="btn-ghost ml-auto" onClick={next}><SkipForward size={14} /> Next</button>
            </div>
            {msg && <p role="status" className="text-xs muted">{msg}</p>}
            <p className="text-xs muted">Engine: {draft.engine}. Approving records that <em>you</em> reviewed it; real sending stays disabled in demo mode.</p>
          </div>) : <div className="lg:col-span-5"><Empty title="No draft selected" hint="Generate drafts, then pick a person on the left." /></div>}
        {current && s && m && (
          <aside className="card space-y-3 p-5 text-sm lg:col-span-4">
            <div><p className="font-medium">{current.name}</p><p className="muted">{current.role} at {s.name} · {s.location}</p></div>
            {m.connections.length > 0 && <div className="rounded-xl bg-brand-light p-3 dark:bg-brand/10"><p className="text-xs font-medium text-brand-dark dark:text-brand">In common</p><p className="mt-0.5">{m.connections.join(" · ")}</p></div>}
            <div><p className="label">Background</p><p className="muted">{current.background || "Not recorded. Check the source."}</p></div>
            {(current.alma_mater?.length ?? 0) > 0 && <div><p className="label">Education</p><p className="muted">{current.alma_mater!.join(", ")}</p></div>}
            <div><p className="label">Why this match</p><ul className="list-disc space-y-1 pl-4 muted">{m.reasons.slice(0, 4).map((r, i) => <li key={i}>{r}</li>)}</ul></div>
            <a className="text-xs text-brand-dark underline dark:text-brand" href={current.source_url} target="_blank" rel="noopener noreferrer">Source</a>
          </aside>)}
      </div>
    </>
  );
}
export default function Page() { return <Guard><Review /></Guard>; }
