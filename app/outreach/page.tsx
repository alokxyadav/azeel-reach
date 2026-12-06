"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { Empty, PageHead, ProgressBar } from "@/components/ui";
import { OUTREACH_STATUSES, type OutreachStatus } from "@/lib/types";

function Outreach() {
  const { data, directory, setOutreach } = useApp();
  const [q, setQ] = useState(""); const [st, setSt] = useState(""); const [sort, setSort] = useState("recent");
  const fm = useMemo(() => new Map(directory.founders.map((f) => [f.id, f])), [directory]); const sm = useMemo(() => new Map(directory.startups.map((s) => [s.id, s])), [directory]);
  const today = new Date().toISOString().slice(0, 10);
  const rows = data.outreach.filter((o) => fm.has(o.founder_id) && (!st || o.status === st) &&
    (!q || `${fm.get(o.founder_id)!.name} ${sm.get(fm.get(o.founder_id)!.startup_id)?.name ?? ""}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => sort === "status" ? OUTREACH_STATUSES.indexOf(a.status) - OUTREACH_STATUSES.indexOf(b.status) : b.last_activity_at.localeCompare(a.last_activity_at));
  const due = data.outreach.filter((o) => o.status !== "Closed" && o.follow_up_on && o.follow_up_on <= today);
  return (
    <>
      <PageHead title="Outreach" sub="Replies are recorded by you. Azeel Reach never claims opens or deliveries." />
      {due.length > 0 && <div className="mb-5 rounded-xl border border-amber-400/40 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-400/10 dark:text-amber-200">
        Follow-ups due: {due.map((o) => fm.get(o.founder_id)?.name).filter(Boolean).join(", ")}</div>}
      {data.outreach.length > 0 && (
        <section className="card mb-5 p-4" aria-label="Pipeline analytics"><p className="mb-3 text-sm font-medium">Pipeline (your records only)</p>
          <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">{OUTREACH_STATUSES.map((s) => { const n = data.outreach.filter((o) => o.status === s).length; return (
            <div key={s}><div className="mb-1 flex justify-between text-xs"><span>{s}</span><span className="muted">{n}</span></div><ProgressBar value={(n / data.outreach.length) * 100} thin /></div>); })}</div>
          <p className="mt-3 text-xs muted">Counts reflect statuses you and the app set. Replies are logged by you; there is no open or click tracking.</p></section>)}
      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <input className="input sm:col-span-2" placeholder="Search founder or startup" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <select className="input" value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option value="">All statuses</option>{OUTREACH_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="recent">Recent activity</option><option value="status">Pipeline stage</option></select>
      </div>
      {rows.length === 0 ? <Empty title="No outreach yet" hint="Save a founder or create a draft and it appears here." action={<Link href="/discover" className="btn-primary">Discover founders</Link>} /> :
        <div className="space-y-3">{rows.map((o) => { const f = fm.get(o.founder_id)!, s = sm.get(f.startup_id);
          const drafts = data.drafts.filter((d) => d.founder_id === f.id);
          return (
            <div key={o.founder_id} className="card grid gap-3 p-4 md:grid-cols-12">
              <div className="md:col-span-3"><Link href={`/founders/${f.id}`} className="font-medium hover:text-brand">{f.name}</Link><p className="text-xs muted">{s?.name}</p>
                <a className="text-xs text-brand-dark underline dark:text-brand" href={f.source_url} target="_blank" rel="noopener noreferrer">Source</a></div>
              <div className="md:col-span-3"><label className="label">Status</label>
                <select className="input" value={o.status} onChange={(e) => setOutreach(f.id, { status: e.target.value as OutreachStatus }, { kind: "status", detail: `Status: ${e.target.value}` })}>{OUTREACH_STATUSES.map((x) => <option key={x}>{x}</option>)}</select>
                <p className="mt-1 text-xs muted">Email: {drafts.length ? drafts[0].status.replace("_", " ") : "no draft"} · {new Date(o.last_activity_at).toLocaleDateString()}</p></div>
              <div className="md:col-span-3"><label className="label">Next action</label><input className="input" defaultValue={o.next_action} onBlur={(e) => e.target.value !== o.next_action && setOutreach(f.id, { next_action: e.target.value })} />
                <label className="label mt-2">Follow up on</label><input type="date" className="input" defaultValue={o.follow_up_on ?? ""} onChange={(e) => setOutreach(f.id, { follow_up_on: e.target.value || null })} /></div>
              <div className="md:col-span-3"><label className="label">Notes</label><textarea className="input min-h-20" defaultValue={o.notes} onBlur={(e) => e.target.value !== o.notes && setOutreach(f.id, { notes: e.target.value })} />
                <Link href={`/compose/${f.id}`} className="mt-1 inline-block text-xs text-brand-dark underline dark:text-brand">{drafts.length ? "Open draft" : "Write email"}</Link></div>
            </div>); })}</div>}
      <section className="mt-8"><h2 className="mb-3 font-medium">Recent activity</h2>
        {data.events.length === 0 ? <p className="text-sm muted">Nothing yet.</p> : <ul className="card divide-y divide-line text-sm dark:divide-white/10">{data.events.slice(0, 8).map((e) => <li key={e.id} className="flex justify-between px-4 py-2"><span>{e.detail} · {fm.get(e.founder_id)?.name}</span><span className="text-xs muted">{new Date(e.created_at).toLocaleString()}</span></li>)}</ul>}</section>
    </>
  );
}
export default function Page() { return <Guard><Outreach /></Guard>; }
