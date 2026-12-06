"use client";
import Link from "next/link";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { FounderCard } from "@/components/FounderCard";
import { Empty, PageHead, ProgressBar } from "@/components/ui";
import { CountUp } from "@/components/CountUp";

function profileCompletion(p: ReturnType<typeof useApp>["data"]["profile"]): number {
  const checks = [p.full_name, p.college, p.graduation_year, p.location, p.education, p.skills.length, p.projects.length, p.experience.length, p.interests.length,
    p.preferences.industries.length, p.preferences.opportunity_types.length];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function Dash() {
  const { data, directory, matches } = useApp();
  const sm = new Map(directory.startups.map((s) => [s.id, s])); const fm = new Map(directory.founders.map((f) => [f.id, f]));
  const today = new Date().toISOString().slice(0, 10);
  const followUps = data.outreach.filter((o) => o.status === "Follow-up required" || (o.follow_up_on && o.follow_up_on <= today && o.status !== "Closed"));
  const pct = profileCompletion(data.profile);
  const stats: [string, number][] = [
    ["Startups in directory", directory.startups.length], ["Founders", directory.founders.length],
    ["Saved founders", data.saved.length], ["Match recommendations", matches.length], ["Email drafts", data.drafts.length],
    ["Test emails", data.events.filter((e) => e.kind === "test_sent").length], ["Follow-ups due", followUps.length],
  ];
  const saved = data.saved.map((id) => fm.get(id)).filter((f) => !!f).slice(0, 3);
  return (
    <>
      <PageHead title={`Hi ${data.profile.full_name.split(" ")[0] || "there"}`} sub="Everything here is computed from your stored data."
        action={<div className="flex gap-2"><Link href="/discover" className="btn-primary">Discover matches</Link><Link href="/outreach" className="btn-ghost">Outreach</Link></div>} />
      <div className="card mb-3 p-4"><div className="mb-2 flex justify-between text-sm"><span className="font-medium">Profile completion</span><span className="muted"><CountUp value={pct} suffix="%" /></span></div><ProgressBar value={pct} />
        {pct < 100 && <p className="mt-2 text-xs muted">A fuller profile gives better matches and more accurate drafts. <Link href="/profile" className="text-brand-dark underline dark:text-brand">Complete it</Link></p>}</div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{stats.map(([l, v], k) => (<div key={l} className="card hover-lift animate-fade-up p-4" style={{ animationDelay: `${k * 50}ms` }}><p className="text-2xl font-semibold"><CountUp value={v} /></p><p className="text-xs muted">{l}</p></div>))}</div>
      <section className="mt-8"><h2 className="mb-3 font-medium">Top matches</h2>
        {matches.length === 0 ? <Empty title="No matches yet" hint="Add skills, interests or preferred industries to your profile to get ranked recommendations." action={<Link href="/profile" className="btn-primary">Edit profile</Link>} />
          : <div className="grid gap-3 md:grid-cols-2">{matches.slice(0, 4).map((m) => { const f = fm.get(m.founder_id)!, s = sm.get(m.startup_id)!; return <FounderCard key={f.id} f={f} s={s} m={m} />; })}</div>}</section>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section><h2 className="mb-3 font-medium">Saved profiles</h2>
          {saved.length === 0 ? <Empty title="Nothing saved" hint="Save founders you want to contact." /> : <div className="space-y-3">{saved.map((f) => <FounderCard key={f!.id} f={f!} s={sm.get(f!.startup_id)!} />)}</div>}</section>
        <section><h2 className="mb-3 font-medium">Recent activity</h2>
          {data.events.length === 0 ? <Empty title="No activity yet" hint="Saving founders and creating drafts shows up here." /> :
            <ul className="card divide-y divide-line text-sm dark:divide-white/10">{data.events.slice(0, 6).map((e) => (
              <li key={e.id} className="flex justify-between gap-3 px-4 py-2.5"><span>{e.detail} · <Link className="hover:text-brand" href={`/founders/${e.founder_id}`}>{fm.get(e.founder_id)?.name ?? "Founder"}</Link></span><span className="shrink-0 text-xs muted">{new Date(e.created_at).toLocaleDateString()}</span></li>))}</ul>}</section>
      </div>
      <section className="mt-8"><h2 className="mb-3 font-medium">Recently added to directory</h2>
        <div className="grid gap-3 md:grid-cols-2">{directory.founders.slice(-4).reverse().map((f) => <FounderCard key={f.id} f={f} s={sm.get(f.startup_id)!} />)}</div></section>
    </>
  );
}
export default function Dashboard() { return <Guard><Dash /></Guard>; }
