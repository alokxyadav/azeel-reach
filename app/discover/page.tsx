"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { FounderCard } from "@/components/FounderCard";
import { Empty, PageHead } from "@/components/ui";
import { INDUSTRIES } from "@/lib/types";
import { LayoutGrid, Table2 } from "lucide-react";
import { VerifBadge } from "@/components/ui";

function Discover() {
  const { matches, directory } = useApp();
  const [q, setQ] = useState(""); const [ind, setInd] = useState(""); const [min, setMin] = useState(0); const [sort, setSort] = useState("score"); const [view, setView] = useState<"cards" | "table">("table");
  const sm = useMemo(() => new Map(directory.startups.map((s) => [s.id, s])), [directory]); const fm = useMemo(() => new Map(directory.founders.map((f) => [f.id, f])), [directory]);
  const rows = useMemo(() => matches.filter((m) => {
    const f = fm.get(m.founder_id), s = sm.get(m.startup_id); if (!f || !s) return false;
    return m.score >= min && (!ind || s.industry === ind) && (!q || `${f.name} ${s.name} ${f.role}`.toLowerCase().includes(q.toLowerCase()));
  }).sort((a, b) => sort === "common" ? b.connections.length - a.connections.length || b.score - a.score : sort === "name" ? fm.get(a.founder_id)!.name.localeCompare(fm.get(b.founder_id)!.name) : b.score - a.score), [matches, q, ind, min, sort, fm, sm]);
  return (
    <>
      <PageHead title="Discover" sub="Ranked by how well each founder and startup fits your profile. Scores are relevance, never a chance of being hired." />
      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <input className="input sm:col-span-2" placeholder="Search founder or company" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <select className="input" value={ind} onChange={(e) => setInd(e.target.value)} aria-label="Industry"><option value="">All industries</option>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select>
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="score">Sort: best match</option><option value="common">Sort: most in common</option><option value="name">Sort: name</option></select>
        <label className="text-xs muted sm:col-span-4">Minimum score: {min} <input type="range" min={0} max={90} step={5} value={min} onChange={(e) => setMin(Number(e.target.value))} className="ml-2 align-middle accent-brand" /></label>
      </div>
      {matches.length === 0 ? <Empty title="Add skills or interests to see matches" action={<Link href="/profile" className="btn-primary">Edit profile</Link>} />
        : rows.length === 0 ? <Empty title="No founders match these filters" />
        : <><div className="mb-3 flex items-center justify-between"><p className="text-sm"><strong>{matches.length}</strong> <span className="muted">founders ranked for you{rows.length !== matches.length ? ` · showing ${rows.length}` : ""}</span></p>
          <div className="flex gap-1" role="group" aria-label="View"><button className={view === "table" ? "btn-primary !p-2" : "btn-ghost !p-2"} aria-label="Table view" aria-pressed={view === "table"} onClick={() => setView("table")}><Table2 size={15} /></button><button className={view === "cards" ? "btn-primary !p-2" : "btn-ghost !p-2"} aria-label="Card view" aria-pressed={view === "cards"} onClick={() => setView("cards")}><LayoutGrid size={15} /></button></div></div>
        {view === "table" ? <div className="card overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-line text-xs muted dark:border-white/10"><tr>{["Rank", "Person", "Role", "Startup", "Location", "Connection", "Fit"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.map((m, k) => { const f = fm.get(m.founder_id)!, s = sm.get(m.startup_id)!; return (
            <tr key={m.founder_id} className="animate-fade-up border-b border-line transition hover:bg-brand-light/60 dark:border-white/5 dark:hover:bg-white/5" style={{ animationDelay: `${Math.min(k, 10) * 40}ms` }}>
              <td className="px-4 py-3 font-medium muted">{k + 1}</td>
              <td className="px-4 py-3"><Link href={`/founders/${f.id}`} className="font-medium hover:text-brand">{f.name}</Link> <VerifBadge v={f.verification} /></td>
              <td className="px-4 py-3 muted">{f.role}</td><td className="px-4 py-3">{s.name}</td><td className="px-4 py-3 muted">{s.location}</td>
              <td className="px-4 py-3">{m.connections.length ? <span className="chip-green">★ {m.connections[0]}{m.connections.length > 1 ? ` +${m.connections.length - 1}` : ""}</span> : <span className="muted">·</span>}</td>
              <td className="px-4 py-3 font-semibold text-brand-dark dark:text-brand" title="Relevance, not a hiring probability">{m.score}</td></tr>); })}</tbody></table></div>
        : <div className="grid gap-3 md:grid-cols-2">{rows.map((m, k) => <FounderCard key={m.founder_id} i={k} f={fm.get(m.founder_id)!} s={sm.get(m.startup_id)!} m={m} />)}</div>}</>}
    </>
  );
}
export default function Page() { return <Guard><Discover /></Guard>; }
