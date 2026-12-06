import type { Profile } from "@/lib/types";

/** "What we read": makes explicit which facts came from the CV/profile and which from the user's answers. */
export function ReadPanel({ p }: { p: Profile }) {
  const cv: [string, string][] = [["College", p.college], ["Graduation", p.graduation_year ? String(p.graduation_year) : ""], ["Skills", p.skills.slice(0, 6).join(", ")], ["Projects", p.projects.map((x) => x.name).filter(Boolean).slice(0, 3).join(", ")], ["Experience", p.experience.map((x) => x.role).filter(Boolean).slice(0, 2).join(", ")]];
  const you: [string, string][] = [["Hometown", p.hometown], ["School", p.high_school], ["Activities", p.activities.join(", ")], ["Interests", p.interests.slice(0, 5).join(", ")]];
  const Block = ({ t, rows }: { t: string; rows: [string, string][] }) => (
    <div><p className="mb-2 text-xs font-semibold uppercase tracking-wide muted">{t}</p>
      <dl className="space-y-1.5 text-sm">{rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-3"><dt className="muted">{k}</dt><dd className={`text-right font-medium transition-all ${v ? "animate-fade-in" : "muted"}`}>{v || "·"}</dd></div>))}</dl></div>);
  return (
    <aside className="card h-fit space-y-5 p-5" aria-label="What we read">
      <p className="font-medium">What we read</p>
      <Block t="From your CV and profile" rows={cv} /><Block t="From your answers" rows={you} />
      <p className="text-xs muted">Nothing here is invented. If a line is empty, we don't have it.</p>
    </aside>);
}
