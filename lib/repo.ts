import type { SupabaseClient } from "@supabase/supabase-js";
import type { EmailDraft, OutreachEvent, OutreachRecord, Profile } from "./types";
import { DEFAULT_WEIGHTS, EMPTY_PROFILE } from "./types.ts";

export interface UserData {
  profile: Profile; saved: string[]; drafts: EmailDraft[]; outreach: OutreachRecord[]; events: OutreachEvent[];
}
export interface Repo {
  load(): Promise<UserData>;
  saveProfile(p: Profile): Promise<void>;
  setSaved(founderId: string, on: boolean): Promise<void>;
  saveDraft(d: EmailDraft): Promise<void>;
  deleteDraft(id: string): Promise<void>;
  upsertOutreach(r: OutreachRecord): Promise<void>;
  addEvent(e: OutreachEvent): Promise<void>;
  wipe(): Promise<void>;
}

export const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2));

/* ───────────── Local demo mode (browser localStorage) ───────────── */
export function localRepo(userKey: string, seed: Partial<Profile>): Repo {
  const k = `azeel:${userKey}`;
  const read = (): UserData => {
    try { const raw = localStorage.getItem(k); if (raw) return JSON.parse(raw) as UserData; } catch { /* fall through */ }
    return { profile: { ...EMPTY_PROFILE, ...seed }, saved: [], drafts: [], outreach: [], events: [] };
  };
  const write = (d: UserData) => localStorage.setItem(k, JSON.stringify(d));
  return {
    async load() { return read(); },
    async saveProfile(p) { const d = read(); d.profile = p; write(d); },
    async setSaved(id, on) { const d = read(); d.saved = on ? [...new Set([...d.saved, id])] : d.saved.filter((x) => x !== id); write(d); },
    async saveDraft(x) { const d = read(); d.drafts = [x, ...d.drafts.filter((y) => y.id !== x.id)]; write(d); },
    async deleteDraft(id) { const d = read(); d.drafts = d.drafts.filter((y) => y.id !== id); write(d); },
    async upsertOutreach(r) { const d = read(); d.outreach = [r, ...d.outreach.filter((y) => y.founder_id !== r.founder_id)]; write(d); },
    async addEvent(e) { const d = read(); d.events = [e, ...d.events].slice(0, 200); write(d); },
    async wipe() { localStorage.removeItem(k); },
  };
}

/* ───────────── Supabase (RLS enforces ownership) ───────────── */
export function supabaseRepo(sb: SupabaseClient, userId: string): Repo {
  const must = <T,>(r: { data: T; error: { message: string } | null }): T => { if (r.error) throw new Error(r.error.message); return r.data; };
  return {
    async load() {
      const [p, pr, sv, dr, ou, ev] = await Promise.all([
        sb.from("profiles").select("*").eq("id", userId).maybeSingle(),
        sb.from("user_preferences").select("*").eq("user_id", userId).maybeSingle(),
        sb.from("saved_founders").select("founder_id").eq("user_id", userId),
        sb.from("email_drafts").select("*").eq("user_id", userId).order("updated_at", { ascending: false }),
        sb.from("outreach_records").select("*").eq("user_id", userId),
        sb.from("outreach_events").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
      ]);
      const row = must(p) as Record<string, unknown> | null; const pref = must(pr) as Record<string, unknown> | null;
      const profile: Profile = { ...EMPTY_PROFILE,
        ...(row ? { full_name: row.full_name as string, email: row.email as string, college: row.college as string, graduation_year: row.graduation_year as number | null,
          location: row.location as string, headline: row.headline as string, hometown: (row.hometown as string) ?? "", high_school: (row.high_school as string) ?? "", activities: (row.activities as string[]) ?? [], education: row.education as string, skills: row.skills as string[],
          projects: row.projects as Profile["projects"], experience: row.experience as Profile["experience"], achievements: row.achievements as string[],
          interests: row.interests as string[], onboarding_completed: row.onboarding_completed as boolean } : {}),
        preferences: pref ? { opportunity_types: pref.opportunity_types as Profile["preferences"]["opportunity_types"], industries: pref.industries as Profile["preferences"]["industries"],
          locations: pref.locations as string[], stages: pref.stages as string[] } : EMPTY_PROFILE.preferences,
        weights: (pref?.weights as Profile["weights"]) ?? DEFAULT_WEIGHTS };
      return {
        profile, saved: (must(sv) as { founder_id: string }[]).map((x) => x.founder_id),
        drafts: (must(dr) as EmailDraft[]),
        outreach: (must(ou) as OutreachRecord[]),
        events: (must(ev) as OutreachEvent[]),
      };
    },
    async saveProfile(p) {
      must(await sb.from("profiles").update({ full_name: p.full_name, college: p.college, graduation_year: p.graduation_year, location: p.location, headline: p.headline, hometown: p.hometown, high_school: p.high_school, activities: p.activities,
        education: p.education, skills: p.skills, projects: p.projects, experience: p.experience, achievements: p.achievements, interests: p.interests,
        onboarding_completed: p.onboarding_completed }).eq("id", userId));
      must(await sb.from("user_preferences").upsert({ user_id: userId, ...p.preferences, weights: p.weights }));
    },
    async setSaved(id, on) {
      if (on) must(await sb.from("saved_founders").upsert({ user_id: userId, founder_id: id }));
      else must(await sb.from("saved_founders").delete().eq("user_id", userId).eq("founder_id", id));
    },
    async saveDraft(d) { must(await sb.from("email_drafts").upsert({ ...d, user_id: userId })); },
    async deleteDraft(id) { must(await sb.from("email_drafts").delete().eq("id", id).eq("user_id", userId)); },
    async upsertOutreach(r) { must(await sb.from("outreach_records").upsert({ ...r, user_id: userId }, { onConflict: "user_id,founder_id" })); },
    async addEvent(e) { must(await sb.from("outreach_events").insert({ ...e, user_id: userId })); },
    async wipe() { /* account deletion cascades via /api/account/delete */ },
  };
}
