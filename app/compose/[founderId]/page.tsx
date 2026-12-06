"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Copy, RefreshCw, Save, Scissors, Send } from "lucide-react";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { DemoBanner, Empty, PageHead } from "@/components/ui";
import { OPPORTUNITIES, type EmailDraft, type Opportunity, type Tone } from "@/lib/types";
import { scoreMatch } from "@/lib/matching";
import { shorten, type Stage } from "@/lib/emailGen";
import { uid } from "@/lib/repo";
import { useToast } from "@/components/Toast";

function Compose() {
  const toast = useToast(); const { founderId } = useParams<{ founderId: string }>(); const { directory, data, user, saveDraft, setOutreach } = useApp();
  const f = directory.founders.find((x) => x.id === founderId); const s = f && directory.startups.find((x) => x.id === f.startup_id);
  const existing = data.drafts.find((d) => d.founder_id === founderId);
  const [opp, setOpp] = useState<Opportunity>(existing?.opportunity_type ?? data.profile.preferences.opportunity_types[0] ?? "Internship");
  const [tone, setTone] = useState<Tone>(existing?.tone ?? "professional"); const [stage, setStage] = useState<Stage>("first");
  const [subject, setSubject] = useState(existing?.subject ?? ""); const [body, setBody] = useState(existing?.body ?? "");
  const [engine, setEngine] = useState<EmailDraft["engine"]>(existing?.engine ?? "template"); const [notes, setNotes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false); const [note, setNote] = useState(""); const [sendMsg, setSendMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const generate = async (short = false) => {
    if (!f || !s) return; setBusy(true); setNote("");
    const m = scoreMatch(data.profile, s, f);
    const r = await fetch("/api/generate", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ profile: data.profile, startup: s, founder: f, options: { opportunity: opp, tone, short, stage, connection: m.connections[0], matchedSkills: m.overlapping_skills, relevantProjects: m.relevant_projects } }) });
    const j = await r.json(); setBusy(false);
    if (!r.ok) return setNote(j.error ?? "Generation failed");
    setSubject(j.subject); setBody(j.body); setEngine(j.engine); setNotes(j.notes ?? []);
    toast(j.engine === "ollama" ? "Draft generated with the open-source model" : "Draft generated from your profile (template)", "info");
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (f && s && !existing && !body) void generate(); }, [f?.id]);

  if (!f || !s) return <Empty title="Founder not found" action={<Link href="/discover" className="btn-primary">Back</Link>} />;
  const draft = (status: EmailDraft["status"]): EmailDraft => ({ id: existing?.id ?? uid(), founder_id: f.id, opportunity_type: opp, tone, subject, body, engine: existing && body === existing.body ? existing.engine : engine, status, updated_at: new Date().toISOString() });
  const testSend = async () => {
    setSendMsg(null);
    const r = await fetch("/api/test-send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subject, body, demoEmail: user?.demo ? user.email : undefined }) });
    const j = await r.json();
    if (!r.ok) { toast(j.error ?? "Blocked", "error"); return setSendMsg({ ok: false, text: j.error ?? "Blocked" }); }
    await saveDraft(draft("test_sent")); await setOutreach(f.id, { status: "Test sent" }, { kind: "test_sent", detail: j.status === "simulated" ? "Test send (simulated)" : "Test send accepted by provider" });
    setSendMsg({ ok: true, text: j.note }); toast(j.status === "simulated" ? "Test send simulated (nothing was emailed)" : "Test email accepted by provider", "success");
  };
  return (
    <>
      <PageHead title="Review email" sub={`To ${f.name}, ${f.role} at ${s.name}`} action={<Link href={`/founders/${f.id}`} className="btn-ghost">Founder profile</Link>} />
      <DemoBanner />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card space-y-4 p-5 lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Recipient (display only, never sent to)</label><input className="input opacity-70" readOnly value={`${f.name} <${f.email ?? "no public email on file"}>`} /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="label">Purpose</label><select className="input" value={opp} onChange={(e) => setOpp(e.target.value as Opportunity)}>{OPPORTUNITIES.map((o) => <option key={o}>{o}</option>)}</select></div>
              <div><label className="label">Email</label><select className="input" value={stage} onChange={(e) => setStage(e.target.value as Stage)}><option value="first">First email</option><option value="follow_up">Follow-up</option><option value="thank_you">Thank-you</option></select></div>
              <div><label className="label">Tone</label><select className="input" value={tone} onChange={(e) => setTone(e.target.value as Tone)}><option value="professional">Professional</option><option value="warm">Warm</option><option value="direct">Direct</option></select></div></div></div>
          <div><label className="label" htmlFor="sub">Subject</label><input id="sub" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
          <div><label className="label" htmlFor="body">Body (edit freely)</label><textarea id="body" className="input min-h-72 font-mono text-[13px] leading-relaxed" value={body} onChange={(e) => setBody(e.target.value)} /></div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" disabled={busy} onClick={() => generate()}><RefreshCw size={14} className={busy ? "animate-spin" : ""} /> {body ? "Regenerate" : "Generate"}</button>
            <button className="btn-ghost" onClick={() => setBody(shorten(body))}><Scissors size={14} /> Shorten</button>
            <button className="btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`); toast("Copied to clipboard"); } catch { toast("Copy failed. Select the text manually.", "error"); } }}><Copy size={14} /> Copy</button>
            <button className="btn-ghost" disabled={!body} onClick={async () => { await saveDraft(draft("draft")); toast("Draft saved"); }}><Save size={14} /> Save draft</button>
            <button className="btn-ghost" disabled={!body} onClick={async () => { await saveDraft(draft("reviewed")); toast("Marked as reviewed"); }}>Mark reviewed</button>
            <button className="btn-primary ml-auto" disabled={!body || !subject} onClick={testSend}><Send size={14} /> Test-send to me</button>
          </div>
          {note && <p role="alert" className="text-sm text-red-600">{note}</p>}
          {sendMsg && <p role="status" className={`text-sm ${sendMsg.ok ? "text-brand-dark dark:text-brand" : "text-red-600"}`}>{sendMsg.text}</p>}
        </div>
        <aside className="card h-fit space-y-3 p-5 text-sm">
          <p className="font-medium">How this was personalised</p>
          <p className="muted">Engine: <span className="chip-green">{engine === "ollama" ? "Open-source model (Ollama)" : engine === "template" ? "Deterministic template" : "Edited manually"}</span></p>
          <ul className="list-disc space-y-1 pl-4 muted">{(notes.length ? notes : ["Uses only details from your profile and the stored company record."]).map((n, i) => <li key={i}>{n}</li>)}</ul>
          <p className="font-medium">Sources</p>
          <ul className="space-y-1 text-xs"><li><a className="text-brand-dark underline dark:text-brand" href={s.source_url} target="_blank" rel="noopener noreferrer">Company source</a></li><li><a className="text-brand-dark underline dark:text-brand" href={f.source_url} target="_blank" rel="noopener noreferrer">Founder source</a></li></ul>
          <p className="text-xs muted">Read and correct before using anywhere. Facts about the company come from records that may be marked unverified.</p>
        </aside>
      </div>
    </>
  );
}
export default function Page() { return <Guard><Compose /></Guard>; }
