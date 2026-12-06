"use client";
import { useEffect, useState } from "react";
import { FileText, Send, ShieldCheck } from "lucide-react";

/** Interactive three-step workflow preview. All people and companies are fictional and labelled as such. */
const TABS = ["Add your background", "Find the right startups", "Review and test-send"] as const;
const FACTS: [string, string][] = [["College", "NIT Patna, 2027"], ["Skills", "Python, React, SQL"], ["Project", "FraudWatch"], ["Hometown", "Patna"], ["Activities", "Cricket, Robotics club"]];
const ROWS = [
  ["Priya Nair", "Co-founder & CTO", "Example AI Labs", "Bengaluru", "★ NIT Patna"], ["Rahul Mehta", "Founder & CEO", "Sample Pay Co", "Mumbai", "★ Cricket"],
  ["Meera Iyer", "Co-founder", "Demo Learn Inc", "Chennai", "★ Patna"], ["Karan Shah", "Head of Engineering", "Placeholder Health", "Pune", "·"],
];

export function WorkflowDemo() {
  const [i, setI] = useState(0); const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => setI((v) => (v + 1) % TABS.length), 7000); return () => clearInterval(id); }, [auto]);
  return (
    <div onMouseEnter={() => setAuto(false)}>
      <div className="mx-auto mb-6 flex max-w-2xl flex-wrap justify-center gap-2" role="tablist" aria-label="Workflow steps">
        {TABS.map((t, k) => (
          <button key={t} role="tab" aria-selected={k === i} onClick={() => { setI(k); setAuto(false); }}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${k === i ? "border-brand bg-brand text-white shadow-md shadow-brand/20" : "border-line hover:border-brand dark:border-white/10"}`}>
            <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] font-semibold ${k === i ? "bg-white/25" : "bg-brand-light text-brand-dark dark:bg-brand/15 dark:text-brand"}`}>{k + 1}</span>{t}</button>))}
      </div>
      <div className="card mx-auto max-w-4xl overflow-hidden p-0">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5 dark:border-white/10" aria-hidden><span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-brand/70" />
          <span className="ml-3 text-xs muted">Illustrative preview, fictional people and companies</span></div>
        <div className="min-h-[19rem] p-5 sm:p-6" key={i}>
          {i === 0 && (
            <div className="grid gap-5 sm:grid-cols-2 animate-fade-up">
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-brand/50 p-4"><FileText className="text-brand" /><div><p className="text-sm font-medium">Asha_Verma_CV.pdf</p><p className="text-xs muted">Read. Review every field next.</p></div></div>
                <div className="rounded-xl border border-line p-3 text-sm dark:border-white/10"><p className="text-xs muted">Where did you grow up?</p><p className="mt-1 font-medium">Patna</p></div>
                <div className="rounded-xl border border-line p-3 text-sm dark:border-white/10"><p className="text-xs muted">What do you spend real time on outside classes?</p><p className="mt-1">I captain my hostel cricket team and run our college robotics club.</p></div>
              </div>
              <div className="rounded-xl bg-brand-light/60 p-4 dark:bg-brand/10"><p className="mb-3 text-xs font-semibold uppercase tracking-wide muted">What we read</p>
                <dl className="space-y-2 text-sm">{FACTS.map(([k, v], n) => <div key={k} className="flex justify-between gap-3 animate-fade-up" style={{ animationDelay: `${150 + n * 160}ms` }}><dt className="muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl></div>
            </div>)}
          {i === 1 && (
            <div className="animate-fade-up overflow-x-auto">
              <p className="mb-3 text-sm"><strong>Founders ranked for you</strong> <span className="muted">· by skills, interests and what you have in common</span></p>
              <table className="w-full min-w-[560px] text-left text-sm"><thead className="text-xs muted"><tr>{["Rank", "Person", "Role", "Startup", "Location", "Connection"].map((h) => <th key={h} className="pb-2 pr-3 font-medium">{h}</th>)}</tr></thead>
                <tbody>{ROWS.map((r, n) => <tr key={r[0]} className="animate-fade-up border-t border-line dark:border-white/10" style={{ animationDelay: `${n * 130}ms` }}><td className="py-2.5 pr-3 muted">{n + 1}</td><td className="pr-3 font-medium">{r[0]}</td><td className="pr-3 muted">{r[1]}</td><td className="pr-3">{r[2]}</td><td className="pr-3 muted">{r[3]}</td><td>{r[4] !== "·" ? <span className="chip-green">{r[4]}</span> : <span className="muted">·</span>}</td></tr>)}</tbody></table>
            </div>)}
          {i === 2 && (
            <div className="animate-fade-up space-y-3">
              <div className="flex items-center gap-2 rounded-xl bg-brand-light px-3 py-2 text-xs text-brand-dark dark:bg-brand/10 dark:text-brand"><ShieldCheck size={14} />Demo mode: sends only to your own verified address. Real founders are blocked server-side.</div>
              <div className="rounded-xl border border-line p-4 text-[13px] leading-relaxed dark:border-white/10"><p className="mb-2 text-xs muted">Subject: Internship enquiry: Asha Verma (Example AI Labs)</p>
                <p>Hi Priya, I'm Asha, a final-year student at NIT Patna. I noticed we share a connection: NIT Patna. I built FraudWatch, an anomaly-detection project in Python, and your fraud API caught my eye. I'd value a short conversation about an internship.</p></div>
              <div className="flex flex-wrap gap-2"><span className="chip">Edit</span><span className="chip">Shorten</span><span className="chip-green">Approve</span><span className="chip-green"><Send size={11} /> Test-send to me</span></div>
            </div>)}
        </div>
      </div>
    </div>
  );
}
