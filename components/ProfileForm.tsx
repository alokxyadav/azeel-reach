"use client";
import { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import type { Profile, Opportunity, Industry } from "@/lib/types";
import { INDUSTRIES, OPPORTUNITIES, STAGES } from "@/lib/types";
import { dedupe } from "@/lib/text";
import { TagInput } from "./ui";

type P = Profile; type Set = (p: P) => void;
const Field = ({ l, children }: { l: string; children: React.ReactNode }) => <div><label className="label">{l}</label>{children}</div>;

export function PersonalSection({ p, set }: { p: P; set: Set }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field l="Full name"><input className="input" value={p.full_name} onChange={(e) => set({ ...p, full_name: e.target.value })} /></Field>
      <Field l="Email (from your account)"><input className="input opacity-70" value={p.email} readOnly /></Field>
      <Field l="College / university"><input className="input" value={p.college} onChange={(e) => set({ ...p, college: e.target.value })} /></Field>
      <Field l="Graduation year"><input type="number" min={1990} max={2100} className="input" value={p.graduation_year ?? ""} onChange={(e) => set({ ...p, graduation_year: e.target.value ? Number(e.target.value) : null })} /></Field>
      <Field l="Location"><input className="input" placeholder="e.g. Bengaluru" value={p.location} onChange={(e) => set({ ...p, location: e.target.value })} /></Field>
      <Field l="Headline (optional)"><input className="input" placeholder="e.g. Final-year CS student, ML + backend" value={p.headline} onChange={(e) => set({ ...p, headline: e.target.value })} /></Field>
    </div>
  );
}

export function CvSection({ p, set }: { p: P; set: Set }) {
  const [state, setState] = useState<{ busy: boolean; msg: string; err: string }>({ busy: false, msg: "", err: "" });
  const upload = async (file: File) => {
    setState({ busy: true, msg: "", err: "" });
    const fd = new FormData(); fd.set("file", file);
    const r = await fetch("/api/resume/parse", { method: "POST", body: fd }); const j = await r.json().catch(() => ({}));
    if (!r.ok) return setState({ busy: false, msg: "", err: j.error ?? "Upload failed" });
    const x = j.parsed as Partial<Profile>;
    // Only fill EMPTY fields so nothing the user typed is overwritten. User reviews everything next.
    set({ ...p, full_name: p.full_name || x.full_name || "", college: p.college || x.college || "", graduation_year: p.graduation_year ?? x.graduation_year ?? null,
      education: p.education || x.education || "", skills: dedupe([...p.skills, ...(x.skills ?? [])]), projects: p.projects.length ? p.projects : x.projects ?? [],
      experience: p.experience.length ? p.experience : x.experience ?? [], achievements: p.achievements.length ? p.achievements : x.achievements ?? [],
      interests: p.interests.length ? p.interests : x.interests ?? [] });
    setState({ busy: false, msg: "CV read. Please review every field in the next step, since automatic extraction can be wrong.", err: "" });
  };
  return (
    <div>
      <label className="card flex cursor-pointer flex-col items-center gap-2 border-dashed p-8 text-center">
        <Upload className="text-brand" /><span className="text-sm font-medium">{state.busy ? "Reading your CV…" : "Upload your CV (PDF, max 5 MB)"}</span>
        <span className="text-xs muted">Optional. You can also skip this and type your details.</span>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </label>
      {state.msg && <p className="mt-3 text-sm text-brand-dark dark:text-brand">{state.msg}</p>}
      {state.err && <p role="alert" className="mt-3 text-sm text-red-600">{state.err}</p>}
    </div>
  );
}

export function BackgroundSection({ p, set }: { p: P; set: Set }) {
  return (
    <div className="space-y-5">
      <Field l="Education"><textarea className="input min-h-20" value={p.education} onChange={(e) => set({ ...p, education: e.target.value })} /></Field>
      <Field l="Technical skills"><TagInput value={p.skills} onChange={(skills) => set({ ...p, skills })} /></Field>
      <div>
        <div className="mb-1 flex items-center justify-between"><span className="label !mb-0">Projects</span>
          <button type="button" className="btn-ghost !py-1" onClick={() => set({ ...p, projects: [...p.projects, { name: "", description: "", tech: [] }] })}><Plus size={14} /> Add</button></div>
        <div className="space-y-3">{p.projects.map((x, i) => (
          <div key={i} className="card space-y-2 p-3">
            <div className="flex gap-2"><input className="input" placeholder="Project name" value={x.name} onChange={(e) => set({ ...p, projects: p.projects.map((y, j) => j === i ? { ...y, name: e.target.value } : y) })} />
              <button type="button" aria-label="Remove project" className="btn-ghost !p-2" onClick={() => set({ ...p, projects: p.projects.filter((_, j) => j !== i) })}><Trash2 size={14} /></button></div>
            <textarea className="input" placeholder="What it does and what you built" value={x.description} onChange={(e) => set({ ...p, projects: p.projects.map((y, j) => j === i ? { ...y, description: e.target.value } : y) })} />
            <TagInput value={x.tech} placeholder="Tech used" onChange={(tech) => set({ ...p, projects: p.projects.map((y, j) => j === i ? { ...y, tech } : y) })} />
          </div>))}</div>
      </div>
      <div>
        <div className="mb-1 flex items-center justify-between"><span className="label !mb-0">Experience</span>
          <button type="button" className="btn-ghost !py-1" onClick={() => set({ ...p, experience: [...p.experience, { role: "", org: "", description: "" }] })}><Plus size={14} /> Add</button></div>
        <div className="space-y-3">{p.experience.map((x, i) => (
          <div key={i} className="card grid gap-2 p-3 sm:grid-cols-2">
            <input className="input" placeholder="Role" value={x.role} onChange={(e) => set({ ...p, experience: p.experience.map((y, j) => j === i ? { ...y, role: e.target.value } : y) })} />
            <div className="flex gap-2"><input className="input" placeholder="Organisation" value={x.org} onChange={(e) => set({ ...p, experience: p.experience.map((y, j) => j === i ? { ...y, org: e.target.value } : y) })} />
              <button type="button" aria-label="Remove experience" className="btn-ghost !p-2" onClick={() => set({ ...p, experience: p.experience.filter((_, j) => j !== i) })}><Trash2 size={14} /></button></div>
            <textarea className="input sm:col-span-2" placeholder="What you did" value={x.description} onChange={(e) => set({ ...p, experience: p.experience.map((y, j) => j === i ? { ...y, description: e.target.value } : y) })} />
          </div>))}</div>
      </div>
      <Field l="Achievements (only things you actually did)"><TagInput value={p.achievements} onChange={(achievements) => set({ ...p, achievements })} /></Field>
      <Field l="Interests"><TagInput value={p.interests} onChange={(interests) => set({ ...p, interests })} /></Field>
    </div>
  );
}

const toggle = <T,>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
export function PreferencesSection({ p, set }: { p: P; set: Set }) {
  const pr = p.preferences; const up = (patch: Partial<typeof pr>) => set({ ...p, preferences: { ...pr, ...patch } });
  const Pill = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) =>
    <button type="button" onClick={onClick} aria-pressed={on} className={on ? "chip-green !px-3 !py-1" : "chip !px-3 !py-1 hover:border-brand"}>{children}</button>;
  return (
    <div className="space-y-5">
      <Field l="Opportunity types"><div className="flex flex-wrap gap-2">{OPPORTUNITIES.map((o) => <Pill key={o} on={pr.opportunity_types.includes(o)} onClick={() => up({ opportunity_types: toggle<Opportunity>(pr.opportunity_types, o) })}>{o}</Pill>)}</div></Field>
      <Field l="Preferred industries"><div className="flex flex-wrap gap-2">{INDUSTRIES.map((o) => <Pill key={o} on={pr.industries.includes(o)} onClick={() => up({ industries: toggle<Industry>(pr.industries, o) })}>{o}</Pill>)}</div></Field>
      <Field l="Preferred locations"><TagInput value={pr.locations} onChange={(locations) => up({ locations })} placeholder="e.g. Bengaluru, Remote" /></Field>
      <Field l="Preferred startup stage"><div className="flex flex-wrap gap-2">{STAGES.filter((s) => s !== "Unknown").map((o) => <Pill key={o} on={pr.stages.includes(o)} onClick={() => up({ stages: toggle(pr.stages, o) })}>{o}</Pill>)}</div></Field>
    </div>
  );
}

/** Conversational "about you" questions that power shared-connection matching. */
export function AboutSection({ p, set }: { p: P; set: Set }) {
  return (
    <div className="space-y-5">
      <p className="text-sm muted">Shared roots make outreach feel human. Only add what you are happy to mention in an email. All optional.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field l="Where did you grow up?"><input className="input" placeholder="e.g. Patna" value={p.hometown} onChange={(e) => set({ ...p, hometown: e.target.value })} /></Field>
        <Field l="Where did you go to school (class 12)?"><input className="input" placeholder="e.g. St. Michael's High School" value={p.high_school} onChange={(e) => set({ ...p, high_school: e.target.value })} /></Field>
      </div>
      <Field l="What do you spend real time on outside classes? (sports, clubs, communities, hobbies)"><TagInput value={p.activities} onChange={(activities) => set({ ...p, activities })} placeholder="e.g. Cricket, Robotics club, Open source" /></Field>
    </div>
  );
}
