"use client";
import Link from "next/link";
import { Bookmark, BookmarkCheck, ExternalLink } from "lucide-react";
import type { Founder, MatchResult, Startup } from "@/lib/types";
import { useApp } from "./AppProvider";
import { EmailBadge, ScoreRing, VerifBadge } from "./ui";

export function FounderCard({ f, s, m, i = 0 }: { f: Founder; s: Startup; m?: MatchResult; i?: number }) {
  const { data, toggleSave } = useApp(); const saved = data.saved.includes(f.id);
  return (
    <div className="card hover-lift flex animate-fade-up gap-4 p-4" style={{ animationDelay: `${Math.min(i, 8) * 55}ms` }}>
      {m && <ScoreRing score={m.score} />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0"><Link href={`/founders/${f.id}`} className="font-medium hover:text-brand">{f.name}</Link>
            <p className="truncate text-sm muted">{f.role} · {s.name} · {s.location}</p></div>
          <button className="btn-ghost !p-2" aria-label={saved ? "Remove saved founder" : "Save founder"} onClick={() => toggleSave(f.id)}><span key={String(saved)} className="inline-flex animate-pop">{saved ? <BookmarkCheck size={16} className="text-brand" /> : <Bookmark size={16} />}</span></button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5"><span className="chip">{s.industry}</span>{m?.connections.slice(0, 2).map((c) => <span key={c} className="chip-green" title="Something you have in common">★ {c}</span>)}<VerifBadge v={f.verification} />{f.email && <EmailBadge s={f.email_status} />}</div>
        {m && <p className="mt-2 line-clamp-2 text-sm muted">{m.reasons.slice(1, 3).join(" ")}</p>}
        <a href={f.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-brand-dark hover:underline dark:text-brand">Source <ExternalLink size={11} /></a>
      </div>
    </div>
  );
}
