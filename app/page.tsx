import Link from "next/link";
import { ArrowRight, BarChart3, ChevronDown, Database, FileText, MailCheck, ShieldCheck, Sparkles, Target } from "lucide-react";
import { HeroDemo } from "@/components/HeroDemo";
import { WorkflowDemo } from "@/components/WorkflowDemo";
import { Reveal } from "@/components/Reveal";
import { CountUp } from "@/components/CountUp";
import { INDUSTRIES } from "@/lib/types";

const FEATURES = [
  [Database, "Sourced, not scraped-and-guessed", "Each record carries its source URL, date and a verification level: verified, public, inferred or unverified.", "md:col-span-2"],
  [Target, "Matching with a human angle", "Six adjustable factors plus shared connections: college, hometown, interests. Never a promise of being hired.", ""],
  [Sparkles, "Open-source AI drafts", "Runs on Ollama, with a deterministic template fallback. No paid API needed.", ""],
  [ShieldCheck, "Demo-safe by design", "Real founders are blocked server-side. Test-sends only reach your verified address.", ""],
  [BarChart3, "Honest tracking", "Statuses, notes and follow-ups. Replies are logged by you. No fake open rates.", "md:col-span-2"],
] as const;

const FAQ = [
  ["Does Azeel Reach email founders for me?", "No. In this assignment build, emails can only be test-sent to your own verified address, and the server enforces it. You review every draft and decide what to do next."],
  ["Where does the startup data come from?", "From official company pages and public sources, recorded with a source URL, date and verification level. Records you haven't verified are labelled unverified."],
  ["Are founder emails guaranteed to work?", "No. Syntax and domain checks cannot prove a mailbox exists. We store only addresses published on official pages and never guess patterns."],
  ["How is this different from bulk email tools?", "Azeel Reach ranks people and helps you write a few thoughtful emails, then you review each one. There is no bulk sending, and in this build real founders cannot be emailed at all."],
  ["Is my CV safe?", "CVs are stored in a private bucket readable only by you, protected by database row-level security. You can delete your account and all data from Profile."],
] as const;

export default function Home() {
  return (
    <div className="-mx-4 overflow-hidden sm:-mx-6">
      <noscript><style>{".reveal{opacity:1!important;transform:none!important}"}</style></noscript>

      {/* Hero */}
      <section className="relative px-4 pb-16 pt-10 sm:px-6 lg:pt-16">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="chip-green animate-fade-up">Built for Indian students and job seekers</span>
            <h1 className="mt-5 animate-fade-up text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl" style={{ animationDelay: "80ms" }}>
              Find the right startups.{" "}
              <span className="animate-gradient bg-gradient-to-r from-brand via-emerald-400 to-brand-dark bg-[length:200%_auto] bg-clip-text text-transparent">Reach the right people.</span>
            </h1>
            <p className="mt-5 max-w-xl animate-fade-up text-lg muted" style={{ animationDelay: "160ms" }}>
              Add your background, discover relevant Indian startups and founders, and send thoughtful, personalised outreach that you review and control.
            </p>
            <div className="mt-8 flex animate-fade-up flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
              <Link href="/register" className="btn-primary group !px-6 !py-3">Get started free <ArrowRight size={16} className="transition group-hover:translate-x-1" /></Link>
              <Link href="/login" className="btn-ghost !px-6 !py-3">Try demo mode</Link>
            </div>
            <ul className="mt-8 flex animate-fade-up flex-wrap gap-x-5 gap-y-2 text-sm muted" style={{ animationDelay: "320ms" }}>
              {["Every record sourced", "Open-source AI", "No emails to real founders"].map((t) => <li key={t} className="flex items-center gap-1.5"><span className="text-brand">✓</span>{t}</li>)}
            </ul>
          </div>
          <div className="animate-fade-in" style={{ animationDelay: "200ms" }}><HeroDemo /></div>
        </div>
      </section>

      {/* Industry marquee */}
      <section aria-label="Industries covered" className="border-y border-line py-4 dark:border-white/10">
        <div className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
          {[...INDUSTRIES, ...INDUSTRIES].map((i, k) => <span key={k} className="chip !px-4 !py-1.5 text-sm" aria-hidden={k >= INDUSTRIES.length}>{i}</span>)}
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-4 py-20 sm:px-6">
        {/* How it works */}
        <section id="how">
          <Reveal><h2 className="text-center text-3xl font-semibold tracking-tight">Three steps from CV to a thoughtful first email</h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-muted">We read your background, rank founders by relevance and what you have in common, then draft emails you review.</p></Reveal>
          <Reveal delay={120}><div className="mt-10"><WorkflowDemo /></div></Reveal>
        </section>

        {/* Bento features */}
        <section>
          <Reveal><h2 className="text-center text-3xl font-semibold tracking-tight">Built to be trusted, not just fast</h2></Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {FEATURES.map(([I, t, d, span], k) => (
              <Reveal key={t} delay={k * 70} className={span}>
                <div className="card hover-lift h-full p-6"><I className="text-brand" size={22} /><h3 className="mt-3 font-medium">{t}</h3><p className="mt-1 text-sm muted">{d}</p></div>
              </Reveal>))}
          </div>
        </section>

        {/* Honest numbers (facts about the product, not user statistics) */}
        <Reveal>
          <section className="card grid gap-6 p-8 text-center sm:grid-cols-4">
            {[[6, "", "weighted matching factors"], [11, "", "industry categories"], [8, "", "outreach stages tracked"], [0, "", "emails sent to real founders"]].map(([v, s, l]) => (
              <div key={String(l)}><p className="text-4xl font-semibold text-brand"><CountUp value={v as number} suffix={s as string} /></p><p className="mt-1 text-sm muted">{l}</p></div>))}
          </section>
        </Reveal>

        {/* Principles */}
        <Reveal>
          <section className="relative overflow-hidden rounded-3xl bg-night p-8 text-white sm:p-12">
            <div className="absolute -right-10 -top-10 h-56 w-56 animate-float-slow rounded-full bg-brand/30 blur-3xl" aria-hidden />
            <div className="relative grid gap-8 md:grid-cols-2">
              <div><FileText className="text-brand" /><h2 className="mt-3 text-2xl font-semibold">Our rules for your outreach</h2><p className="mt-2 text-sm text-white/70">Cold email works when it is specific and honest. So the product enforces it.</p></div>
              <ul className="space-y-3 text-sm text-white/85">
                {["Drafts only use facts from your profile and the company record", "A match score measures relevance, never your chance of being hired", "Syntax and MX checks are labelled for what they are, not as proof", "No guessed addresses, no bulk sending, no fake open tracking"].map((t) => <li key={t} className="flex gap-3"><span className="text-brand">✓</span>{t}</li>)}
              </ul>
            </div>
          </section>
        </Reveal>

        {/* FAQ */}
        <section className="mx-auto max-w-2xl">
          <Reveal><h2 className="text-center text-3xl font-semibold tracking-tight">Questions</h2></Reveal>
          <div className="mt-8 space-y-3">
            {FAQ.map(([q, a], k) => (
              <Reveal key={q} delay={k * 60}>
                <details className="card group p-4">
                  <summary className="flex items-center justify-between gap-3 font-medium">{q}<ChevronDown size={16} className="chev shrink-0 transition-transform duration-300" /></summary>
                  <p className="mt-3 text-sm muted">{a}</p>
                </details>
              </Reveal>))}
          </div>
        </section>

        {/* CTA */}
        <Reveal>
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-10 text-center text-white">
            <div className="absolute inset-0 grid-bg opacity-30" aria-hidden />
            <h2 className="relative text-3xl font-semibold">Ready to find your startup?</h2>
            <p className="relative mx-auto mt-2 max-w-md text-white/85">Create a free account, or explore instantly in demo mode.</p>
            <div className="relative mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/register" className="btn bg-white !px-6 !py-3 text-brand-dark hover:bg-brand-light">Get started <ArrowRight size={16} /></Link>
              <Link href="/docs" className="btn border border-white/40 !px-6 !py-3 text-white hover:bg-white/10">How it works</Link>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
