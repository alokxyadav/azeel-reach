"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, Upload } from "lucide-react";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { Empty, PageHead, VerifBadge } from "@/components/ui";
import { INDUSTRIES } from "@/lib/types";
import { CSV_HEADERS, exportCsv, importAny, type ImportResult } from "@/lib/directory";
import { toCsv } from "@/lib/csv";

function Startups() {
  const { directory, importDirectory, user } = useApp();
  const [q, setQ] = useState(""); const [ind, setInd] = useState(""); const [msg, setMsg] = useState<string[]>([]); const [pending, setPending] = useState<ImportResult | null>(null); const file = useRef<HTMLInputElement>(null);
  const rows = useMemo(() => directory.startups.filter((s) => (!ind || s.industry === ind) && (!q || `${s.name} ${s.description} ${s.location}`.toLowerCase().includes(q.toLowerCase()))), [directory, q, ind]);
  const download = () => { const u = URL.createObjectURL(new Blob([exportCsv(directory)], { type: "text/csv" })); const a = document.createElement("a"); a.href = u; a.download = "azeel-startups.csv"; a.click(); URL.revokeObjectURL(u); };
  const save = (name: string, text: string, type: string) => { const u = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement("a"); a.href = u; a.download = name; a.click(); URL.revokeObjectURL(u); };
  const template = () => save("azeel-import-template.csv", toCsv([[...CSV_HEADERS], ["Example Co (delete me)", "https://example.com", "SaaS", "Bengaluru", "What they do", "Main product", 2021, "Seed", "https://example.com/about", "2026-12-01", "public", "Jane Doe", "Co-founder & CEO", "", "", "https://example.com/team", "public", "", "", "IIT Madras;NIT Patna", "Cricket;Open source"]]), "text/csv");
  const onFile = async (f: File) => {
    if (user && !user.demo) { setMsg(["Production data is shared by all users, so load it with `npm run seed -- your.csv` (see SETUP_GUIDE.md). Browser-only import is for demo mode."]); return; }
    setMsg([]); setPending(importAny(await f.text(), f.name)); // preview first: nothing is added until the user confirms
    if (file.current) file.current.value = "";
  };
  const apply = () => {
    if (!pending) return;
    importDirectory(pending.directory);
    setMsg([`Added ${pending.directory.startups.length} startups and ${pending.directory.founders.length} founders to this browser.`]); setPending(null);
  };
  return (
    <>
      <PageHead title="Startups" sub={`${directory.startups.length} startups, ${directory.founders.length} founders. Every record shows its source and verification level.`}
        action={<div className="flex gap-2"><button className="btn-ghost" onClick={() => file.current?.click()}><Upload size={14} /> Import CSV / JSON</button><button className="btn-ghost" onClick={template}><Download size={14} /> Template</button><button className="btn-ghost" onClick={download}><Download size={14} /> Export CSV</button>
          <input ref={file} type="file" accept=".csv,.json,text/csv,application/json" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} /></div>} />
      {pending && (
        <div className="mb-4 rounded-xl border border-line p-4 text-sm dark:border-white/10" role="region" aria-label="Import preview">
          <p className="font-medium">Import preview</p>
          <p className="mt-1">{pending.directory.startups.length} startups and {pending.directory.founders.length} founders passed validation{pending.errors.length ? `; ${pending.errors.length} issue(s) below` : ""}. Nothing is saved until you confirm.</p>
          {pending.errors.length > 0 && <ul className="mt-2 list-disc pl-5 text-xs muted">{pending.errors.slice(0, 8).map((e, i) => <li key={i}>{e}</li>)}{pending.errors.length > 8 && <li>…and {pending.errors.length - 8} more</li>}</ul>}
          <div className="mt-3 flex gap-2"><button className="btn-primary" disabled={pending.directory.startups.length === 0} onClick={apply}>Add to my directory</button><button className="btn-ghost" onClick={() => setPending(null)}>Cancel</button></div>
        </div>)}
      {msg.length > 0 && <div className="mb-4 rounded-xl border border-line p-3 text-xs dark:border-white/10">{msg.map((m, i) => <p key={i}>{m}</p>)}</div>}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <input className="input sm:col-span-2" placeholder="Search startups" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search startups" />
        <select className="input" value={ind} onChange={(e) => setInd(e.target.value)} aria-label="Industry"><option value="">All industries</option>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select>
      </div>
      {rows.length === 0 ? <Empty title="No startups found" hint="Import a CSV or JSON file (use the Template button)." /> :
        <div className="grid gap-3 md:grid-cols-2">{rows.map((s) => (
          <div key={s.id} className="card p-4">
            <div className="flex items-start justify-between gap-2"><div><h3 className="font-medium">{s.name}</h3><p className="text-xs muted">{s.location} · {s.industry}{s.founded_year ? ` · est. ${s.founded_year}` : ""}{s.stage ? ` · ${s.stage}` : ""}</p></div><VerifBadge v={s.verification} /></div>
            <p className="mt-2 text-sm">{s.description}</p>{s.product && <p className="mt-1 text-sm muted">Product: {s.product}</p>}
            <div className="mt-3 flex flex-wrap gap-1.5">{directory.founders.filter((f) => f.startup_id === s.id).map((f) => <Link key={f.id} href={`/founders/${f.id}`} className="chip hover:border-brand">{f.name}</Link>)}</div>
            <p className="mt-3 flex gap-3 text-xs"><a className="inline-flex items-center gap-1 text-brand-dark hover:underline dark:text-brand" href={s.website} target="_blank" rel="noopener noreferrer">Website <ExternalLink size={11} /></a>
              <a className="inline-flex items-center gap-1 text-brand-dark hover:underline dark:text-brand" href={s.source_url} target="_blank" rel="noopener noreferrer">Source <ExternalLink size={11} /></a>
              <span className="muted">Researched: {s.researched_on ?? "not yet"}</span></p>
          </div>))}</div>}
    </>
  );
}
export default function Page() { return <Guard><Startups /></Guard>; }
