"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { useApp } from "./AppProvider";

const PAGES: [string, string][] = [["Dashboard", "/dashboard"], ["Discover", "/discover"], ["Startups", "/startups"], ["Saved", "/saved"], ["Review", "/review"], ["Outreach", "/outreach"], ["Profile", "/profile"]];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { directory } = useApp(); const router = useRouter();
  const [q, setQ] = useState(""); const [i, setI] = useState(0); const input = useRef<HTMLInputElement>(null);
  const items = useMemo(() => {
    const sm = new Map(directory.startups.map((s) => [s.id, s]));
    const pg = PAGES.map(([label, href]) => ({ label, sub: "Go to page", href }));
    const all = [...pg,
      ...directory.founders.map((f) => ({ label: f.name, sub: `${f.role} · ${sm.get(f.startup_id)?.name ?? ""}`, href: `/founders/${f.id}` })),
      ...directory.startups.map((s) => ({ label: s.name, sub: `${s.industry} · ${s.location}`, href: "/startups" }))];
    const t = q.trim().toLowerCase();
    return (t ? all.filter((x) => `${x.label} ${x.sub}`.toLowerCase().includes(t)) : pg).slice(0, 8);
  }, [q, directory]);
  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => input.current?.focus(), 0); } }, [open]);
  useEffect(() => setI(0), [q]);
  if (!open) return null;
  const go = (href: string) => { onClose(); router.push(href); };
  return (
    <div className="fixed inset-0 z-50 grid place-items-start justify-items-center bg-black/40 p-4 pt-[15vh] backdrop-blur-sm animate-fade-in" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Search" className="card w-full max-w-lg animate-fade-up overflow-hidden bg-white shadow-2xl dark:bg-night"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(v + 1, items.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(v - 1, 0)); }
          else if (e.key === "Enter" && items[i]) go(items[i].href);
        }}>
        <div className="flex items-center gap-2 border-b border-line px-4 dark:border-white/10"><Search size={16} className="muted" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search founders, startups, pages…" className="w-full bg-transparent py-3.5 text-sm outline-none" aria-label="Search" /></div>
        <ul className="max-h-80 overflow-y-auto p-2" role="listbox">
          {items.length === 0 && <li className="px-3 py-6 text-center text-sm muted">No results</li>}
          {items.map((x, k) => (
            <li key={x.href + x.label} role="option" aria-selected={k === i}>
              <button onMouseEnter={() => setI(k)} onClick={() => go(x.href)} className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${k === i ? "bg-brand-light dark:bg-brand/15" : ""}`}>
                <span className="min-w-0"><span className="block truncate font-medium">{x.label}</span><span className="block truncate text-xs muted">{x.sub}</span></span>
                {k === i && <CornerDownLeft size={14} className="shrink-0 text-brand" />}
              </button>
            </li>))}
        </ul>
      </div>
    </div>
  );
}
