"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Bookmark, BookmarkCheck, ExternalLink, Mail } from "lucide-react";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { EmailBadge, Empty, ProgressBar, ScoreRing, VerifBadge } from "@/components/ui";
import { scoreMatch } from "@/lib/matching";
import { STATUS_LABEL } from "@/lib/emailVerify";

function Profile() {
  const { id } = useParams<{ id: string }>(); const { directory, data, toggleSave } = useApp();
  const f = directory.founders.find((x) => x.id === id); const s = f && directory.startups.find((x) => x.id === f.startup_id);
  if (!f || !s) return <Empty title="Founder not found" action={<Link href="/discover" className="btn-primary">Back to Discover</Link>} />;
  const m = scoreMatch(data.profile, s, f); const saved = data.saved.includes(f.id);
  const W: [string, number][] = [["Skills", m.breakdown.skills], ["Industry", m.breakdown.industry], ["Projects & experience", m.breakdown.experience], ["Company/product", m.breakdown.product], ["Role fit", m.breakdown.role], ["Location", m.breakdown.location]];
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h1 className="text-2xl font-semibold">{f.name}</h1><p className="muted">{f.role} at {s.name}</p></div>
            <div className="flex gap-2"><button className="btn-ghost" onClick={() => toggleSave(f.id)}>{saved ? <><BookmarkCheck size={16} className="text-brand" /> Saved</> : <><Bookmark size={16} /> Save founder</>}</button>
              <Link href={`/compose/${f.id}`} className="btn-primary"><Mail size={16} /> Draft email</Link></div></div>
          <div className="mt-3 flex flex-wrap gap-1.5"><span className="chip">{s.industry}</span><span className="chip">{s.location}</span><VerifBadge v={f.verification} /></div>
          <h2 className="mt-6 font-medium">About {s.name}</h2><p className="mt-1 text-sm">{s.description}</p>{s.product && <p className="mt-1 text-sm muted">Product: {s.product}</p>}
          <h2 className="mt-6 font-medium">Background</h2><p className="mt-1 text-sm muted">{f.background || "No background recorded yet. Check the source page below; we do not fill gaps with guesses."}</p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <a className="inline-flex items-center gap-1 text-brand-dark hover:underline dark:text-brand" href={s.website} target="_blank" rel="noopener noreferrer">Website <ExternalLink size={12} /></a>
            {f.profile_url && <a className="inline-flex items-center gap-1 text-brand-dark hover:underline dark:text-brand" href={f.profile_url} target="_blank" rel="noopener noreferrer">Professional profile <ExternalLink size={12} /></a>}
            <a className="inline-flex items-center gap-1 text-brand-dark hover:underline dark:text-brand" href={f.source_url} target="_blank" rel="noopener noreferrer">Original source <ExternalLink size={12} /></a></div>
        </div>
        <div className="card p-6"><h2 className="font-medium">Public contact</h2>
          {f.email ? <div className="mt-2 space-y-1 text-sm"><p>{f.email} <EmailBadge s={f.email_status} /></p>
              <p className="muted">Source: {f.email_source_url ? <a className="underline" href={f.email_source_url} target="_blank" rel="noopener noreferrer">{f.email_source_url}</a> : "none recorded"}</p>
              <p className="text-xs muted">Status "{STATUS_LABEL[f.email_status]}" does not prove the mailbox exists. Emails to real founders are disabled in this demo.</p></div>
            : <p className="mt-2 text-sm muted">No public contact email found yet. We never guess addresses.</p>}</div>
      </div>
      <aside className="card h-fit space-y-4 p-6">
        <div className="flex items-center gap-3"><ScoreRing score={m.score} /><div><p className="font-medium">Relevance score</p><p className="text-xs muted">Not a probability of being hired.</p></div></div>
        <ul className="space-y-2">{W.map(([l, v]) => (<li key={l}><div className="flex justify-between text-xs"><span>{l}</span><span>{Math.round(v)}</span></div><ProgressBar value={v} thin /></li>))}</ul>
        <div><p className="mb-1 text-sm font-medium">Why this recommendation</p><ul className="list-disc space-y-1 pl-4 text-sm muted">{m.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
        {m.connections.length > 0 && <div className="rounded-xl bg-brand-light p-3 text-sm dark:bg-brand/10"><p className="font-medium text-brand-dark dark:text-brand">In common</p><p className="mt-1 muted">{m.connections.join(" · ")}</p></div>}
        {m.overlapping_skills.length > 0 && <div className="flex flex-wrap gap-1.5">{m.overlapping_skills.map((k) => <span key={k} className="chip-green">{k}</span>)}</div>}
      </aside>
    </div>
  );
}
export default function Page() { return <Guard><Profile /></Guard>; }
