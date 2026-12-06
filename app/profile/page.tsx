"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { AboutSection, BackgroundSection, CvSection, PersonalSection, PreferencesSection } from "@/components/ProfileForm";
import { PageHead } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { DEFAULT_WEIGHTS, type Profile, type Weights } from "@/lib/types";

const WL: Record<keyof Weights, string> = { skills: "Skills compatibility", industry: "Industry interest", experience: "Projects & experience", product: "Company/product relevance", role: "Role & opportunity", location: "Location" };

function Sec({ t, children }: { t: string; children: React.ReactNode }) { return <section className="card p-6"><h2 className="mb-4 font-medium">{t}</h2>{children}</section>; }

function ProfilePage() {
  const { data, saveProfile, deleteAccount, user } = useApp(); const router = useRouter(); const toast = useToast();
  const [p, setP] = useState<Profile>(data.profile); const [saved, setSaved] = useState(false); const [err, setErr] = useState("");
  const total = Object.values(p.weights).reduce((a, b) => a + b, 0);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHead title="Profile" sub="Everything here is used for matching and email drafts. Edit freely." action={<button className="btn-primary" onClick={async () => { await saveProfile(p); toast("Profile saved"); setSaved(true); setTimeout(() => setSaved(false), 2000); }}>{saved ? "Saved ✓" : "Save changes"}</button>} />
      <Sec t="Personal"><PersonalSection p={p} set={setP} /></Sec>
      <Sec t="Re-import from CV"><CvSection p={p} set={setP} /></Sec>
      <Sec t="Background"><BackgroundSection p={p} set={setP} /></Sec>
      <Sec t="About you (shared connections)"><AboutSection p={p} set={setP} /></Sec>
      <Sec t="Opportunity preferences"><PreferencesSection p={p} set={setP} /></Sec>
      <Sec t="Matching weights">
        <p className="mb-3 text-xs muted">Weights are normalised to 100%. Currently summing to {total}. Scores measure relevance, not hiring odds.</p>
        <div className="space-y-3">{(Object.keys(WL) as (keyof Weights)[]).map((k) => (
          <label key={k} className="flex items-center gap-3 text-sm"><span className="w-48 shrink-0">{WL[k]}</span><input type="range" min={0} max={50} value={p.weights[k]} className="flex-1 accent-brand" onChange={(e) => setP({ ...p, weights: { ...p.weights, [k]: Number(e.target.value) } })} /><span className="w-8 text-right muted">{p.weights[k]}</span></label>))}</div>
        <button className="btn-ghost mt-3" onClick={() => setP({ ...p, weights: DEFAULT_WEIGHTS })}>Reset to defaults</button>
      </Sec>
      <Sec t="Account and data">
        <p className="text-sm muted">Signed in as {user?.email}{user?.demo ? " (local demo; data lives only in this browser)" : ""}. Deleting your account permanently removes your profile, CVs, drafts and outreach records.</p>
        {err && <p role="alert" className="mt-2 text-sm text-red-600">{err}</p>}
        <button className="mt-3 rounded-xl border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
          onClick={async () => { if (!confirm("Delete your account and all data? This cannot be undone.")) return; try { await deleteAccount(); router.push("/"); } catch (e) { setErr((e as Error).message); } }}>Delete account</button>
      </Sec>
    </div>
  );
}
export default function Page() { return <Guard><ProfilePage /></Guard>; }
