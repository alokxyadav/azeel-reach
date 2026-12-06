"use client";
import { useEffect, useState } from "react";

/** Illustrative product preview. Companies and people here are fictional and labelled as such. */
const EXAMPLES = [
  { co: "Example AI Labs", ind: "AI and ML", score: 86, why: ["Your Python and ML skills appear in their product description", "Your FraudWatch project relates to their domain"], skills: ["Python", "ML"],
    mail: "Hi Priya, I'm Asha, a final-year student at NIT Patna. I built FraudWatch, an anomaly-detection project in Python, and your fraud API caught my eye. Could we talk about an internship?" },
  { co: "Sample Pay Co", ind: "FinTech", score: 74, why: ["Matches your preferred industry: FinTech", "Backend experience fits their engineering team"], skills: ["Node", "SQL"],
    mail: "Hi Rahul, I'm Asha, studying at NIT Patna. I've built REST backends in Node and SQL, and would value 15 minutes to learn if there is an opening on your team." },
  { co: "Demo Learn Inc", ind: "EdTech", score: 68, why: ["Interest in education tools overlaps their mission", "React project matches their web product"], skills: ["React"],
    mail: "Hi Meera, I'm Asha from NIT Patna. I built a React study planner and admire what you are doing in EdTech. Is there a chance to contribute as an intern?" },
];

function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setN(text.length); return; }
    setN(0); const id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 2)), 22); return () => clearInterval(id);
  }, [text]);
  return <>{text.slice(0, n)}<span className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 animate-caret bg-brand" aria-hidden /></>;
}

export function HeroDemo() {
  const [i, setI] = useState(0); const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused) return; const id = setInterval(() => setI((v) => (v + 1) % EXAMPLES.length), 6500); return () => clearInterval(id); }, [paused]);
  const e = EXAMPLES[i]; const r = 20, c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto w-full max-w-md" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="absolute -left-8 -top-8 h-40 w-40 animate-float rounded-full bg-brand/25 blur-3xl" aria-hidden />
      <div className="absolute -bottom-10 -right-6 h-44 w-44 animate-float-slow rounded-full bg-emerald-300/30 blur-3xl" aria-hidden />
      <div className="card relative animate-float p-5 shadow-xl shadow-brand/10" key={i}>
        <div className="animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 shrink-0">
              <span className="absolute inset-0 animate-ring rounded-full border border-brand" aria-hidden />
              <svg viewBox="0 0 48 48" className="-rotate-90"><circle cx="24" cy="24" r={r} fill="none" stroke="currentColor" className="text-line dark:text-white/10" strokeWidth="4" />
                <circle cx="24" cy="24" r={r} fill="none" stroke="#16A36A" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (e.score / 100) * c} style={{ transition: "stroke-dashoffset 1s ease" }} /></svg>
              <span className="absolute inset-0 grid place-items-center text-xs font-semibold">{e.score}</span>
            </div>
            <div className="min-w-0"><p className="font-medium">{e.co}</p><p className="text-xs muted">{e.ind} · Relevance score</p></div>
            <span className="chip-green ml-auto">Example</span>
          </div>
          <ul className="mt-4 space-y-1.5 text-sm muted">{e.why.map((w, k) => <li key={w} className="flex gap-2 animate-fade-up" style={{ animationDelay: `${200 + k * 180}ms` }}><span className="text-brand">✓</span>{w}</li>)}</ul>
          <div className="mt-3 flex gap-1.5">{e.skills.map((s) => <span key={s} className="chip-green">{s}</span>)}</div>
          <div className="mt-4 rounded-xl border border-line bg-white/60 p-3 text-[13px] leading-relaxed dark:border-white/10 dark:bg-white/5">
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wide muted">Draft preview</p><Typed text={e.mail} />
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-2" role="tablist" aria-label="Example matches">
        {EXAMPLES.map((_, k) => <button key={k} role="tab" aria-selected={k === i} aria-label={`Example ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-brand" : "w-1.5 bg-line dark:bg-white/20"}`} />)}
      </div>
      <p className="mt-2 text-center text-[11px] muted">Illustrative example with fictional companies and people.</p>
    </div>
  );
}
