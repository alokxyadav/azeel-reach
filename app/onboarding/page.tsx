"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { AboutSection, BackgroundSection, CvSection, PersonalSection, PreferencesSection } from "@/components/ProfileForm";
import { ReadPanel } from "@/components/ReadPanel";
import { ProgressBar } from "@/components/ui";
import type { Profile } from "@/lib/types";

const STEPS = [["Personal", "Tell us about you"], ["CV", "Upload your CV"], ["Background", "Review your background"], ["About you", "What shapes you outside the CV?"], ["Preferences", "What are you looking for?"]] as const;

function Wizard() {
  const { data, user, saveProfile } = useApp(); const router = useRouter();
  const [p, setP] = useState<Profile>(data.profile); const [step, setStep] = useState(0); const [busy, setBusy] = useState(false);
  useEffect(() => { setP((cur) => ({ ...cur, full_name: cur.full_name || user?.name || "", email: user?.email ?? cur.email })); }, [user]);
  const last = STEPS.length - 1;
  const finish = async () => { setBusy(true); await saveProfile({ ...p, onboarding_completed: true }); router.push("/dashboard"); };
  const next = async () => { await saveProfile(p); setStep(step + 1); };
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-4"><div className="mb-2 flex justify-between text-xs muted"><span>Step {step + 1} of {STEPS.length}: {STEPS[step][0]}</span><span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span></div><ProgressBar value={((step + 1) / STEPS.length) * 100} thin /></div>
        <div className="card animate-fade-up p-6" key={step}>
          <h1 className="mb-4 text-xl font-semibold">{STEPS[step][1]}</h1>
          {step === 0 && <PersonalSection p={p} set={setP} />}
          {step === 1 && <CvSection p={p} set={setP} />}
          {step === 2 && <><p className="mb-4 text-sm muted">Edit anything. We never add qualifications you have not entered.</p><BackgroundSection p={p} set={setP} /></>}
          {step === 3 && <AboutSection p={p} set={setP} />}
          {step === 4 && <PreferencesSection p={p} set={setP} />}
          <div className="mt-6 flex justify-between">
            <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
            {step < last ? <button className="btn-primary" disabled={step === 0 && !p.full_name.trim()} onClick={next}>Continue</button>
              : <button className="btn-primary" disabled={busy || p.skills.length === 0} onClick={finish}>{busy ? "Saving…" : "Finish and find startups"}</button>}
          </div>
          {step === last && p.skills.length === 0 && <p className="mt-2 text-right text-xs muted">Add at least one skill in step 3 so matching has something to work with.</p>}
        </div>
      </div>
      <ReadPanel p={p} />
    </div>
  );
}
export default function Onboarding() { return <Guard allowIncomplete><Wizard /></Guard>; }
