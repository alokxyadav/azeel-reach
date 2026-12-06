"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Directory, EmailDraft, MatchResult, OutreachRecord, OutreachStatus, Profile } from "@/lib/types";
import { EMPTY_PROFILE, OUTREACH_STATUSES } from "@/lib/types";
import { localRepo, supabaseRepo, uid, type Repo, type UserData } from "@/lib/repo";
import { rankAll } from "@/lib/matching";
import { mergeDirectories } from "@/lib/directory";
import { supabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { safeAvatar } from "@/lib/nav";
import { useToast } from "./Toast";

export interface AuthUser { id: string; email: string; name: string; verified: boolean; demo: boolean; avatar?: string; }
interface Ctx {
  ready: boolean; user: AuthUser | null; data: UserData; directory: Directory; matches: MatchResult[];
  saveProfile(p: Profile): Promise<void>;
  toggleSave(founderId: string): Promise<void>;
  saveDraft(d: EmailDraft): Promise<void>; deleteDraft(id: string): Promise<void>;
  setOutreach(founderId: string, patch: Partial<OutreachRecord>, event?: { kind: string; detail: string }): Promise<void>;
  importDirectory(d: Directory): void;
  demoLogin(name: string, email: string): void; signOut(): Promise<void>; deleteAccount(): Promise<void>;
}
const EMPTY: UserData = { profile: EMPTY_PROFILE, saved: [], drafts: [], outreach: [], events: [] };
const EMPTY_DIR: Directory = { startups: [], founders: [], source: "seed" };
const C = createContext<Ctx | null>(null);
export const useApp = (): Ctx => { const c = useContext(C); if (!c) throw new Error("AppProvider missing"); return c; };

const rank = (s: OutreachStatus) => OUTREACH_STATUSES.indexOf(s);

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<UserData>(EMPTY);
  const [baseDir, setBaseDir] = useState<Directory>(EMPTY_DIR);
  const [imported, setImported] = useState<Directory>(EMPTY_DIR);
  const [repo, setRepo] = useState<Repo | null>(null);
  const toast = useToast();

  const attach = useCallback(async (u: AuthUser | null) => {
    setUser(u);
    if (!u) { setRepo(null); setData(EMPTY); setReady(true); return; }
    const r = u.demo ? localRepo(u.id, { full_name: u.name, email: u.email }) : supabaseRepo(supabaseBrowser(), u.id);
    setRepo(r);
    try { setData(await r.load()); } catch (e) { console.error(e); setData({ ...EMPTY, profile: { ...EMPTY_PROFILE, full_name: u.name, email: u.email } }); }
    setReady(true);
  }, []);

  useEffect(() => {
    fetch("/api/directory").then((r) => r.json()).then(setBaseDir).catch(() => undefined);
    try { const raw = localStorage.getItem("azeel:imported"); if (raw) setImported(JSON.parse(raw)); } catch { /* ignore */ }
    if (isSupabaseConfigured()) {
      const sb = supabaseBrowser();
      const map = (u: { id: string; email?: string | null; email_confirmed_at?: string | null; user_metadata?: Record<string, unknown> }): AuthUser => ({
        id: u.id, email: u.email ?? "", verified: Boolean(u.email_confirmed_at), demo: false, name: String(u.user_metadata?.full_name ?? u.user_metadata?.name ?? ""), avatar: safeAvatar(u.user_metadata?.avatar_url ?? u.user_metadata?.picture),
      });
      sb.auth.getUser().then(({ data: d }) => attach(d.user ? map(d.user) : null));
      const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { void attach(s?.user ? map(s.user) : null); });
      return () => sub.subscription.unsubscribe();
    }
    try { const raw = localStorage.getItem("azeel:demo-user"); void attach(raw ? (JSON.parse(raw) as AuthUser) : null); } catch { void attach(null); }
  }, [attach]);

  const directory = useMemo(() => mergeDirectories(baseDir, imported), [baseDir, imported]);
  const matches = useMemo(() => (data.profile.skills.length || data.profile.interests.length || data.profile.preferences.industries.length
    ? rankAll(data.profile, directory.startups, directory.founders) : []), [data.profile, directory]);

  const mutate = useCallback(async (fn: (d: UserData) => UserData, op: (r: Repo) => Promise<void>) => {
    if (!repo) return; setData(fn);
    try { await op(repo); } catch (e) {
      console.error(e); toast("Could not save that change. Your data was reloaded.", "error");
      try { setData(await repo.load()); } catch { /* keep optimistic state */ }
    }
  }, [repo, toast]);

  const logEvent = useCallback((founder_id: string, kind: string, detail: string) => {
    const e = { id: uid(), founder_id, kind, detail, created_at: new Date().toISOString() };
    return mutate((d) => ({ ...d, events: [e, ...d.events] }), (r) => r.addEvent(e));
  }, [mutate]);

  const setOutreach: Ctx["setOutreach"] = useCallback(async (fid, patch, event) => {
    const cur = data.outreach.find((o) => o.founder_id === fid);
    const next: OutreachRecord = { founder_id: fid, status: "Discovered", notes: "", next_action: "", follow_up_on: null, ...cur, ...patch, last_activity_at: new Date().toISOString() };
    // Auto-advance never moves a record backwards unless the caller sets the status explicitly.
    if (!patch.status && cur && rank(cur.status) > rank(next.status)) next.status = cur.status;
    await mutate((d) => ({ ...d, outreach: [next, ...d.outreach.filter((o) => o.founder_id !== fid)] }), (r) => r.upsertOutreach(next));
    if (event) await logEvent(fid, event.kind, event.detail);
  }, [data.outreach, mutate, logEvent]);

  const value: Ctx = {
    ready, user, data, directory, matches,
    saveProfile: async (p) => { await mutate((d) => ({ ...d, profile: p }), (r) => r.saveProfile(p)); },
    toggleSave: async (fid) => {
      const on = !data.saved.includes(fid);
      await mutate((d) => ({ ...d, saved: on ? [...d.saved, fid] : d.saved.filter((x) => x !== fid) }), (r) => r.setSaved(fid, on));
      toast(on ? "Saved to your list" : "Removed from saved", "success");
      if (on) await setOutreach(fid, { status: data.outreach.find((o) => o.founder_id === fid)?.status ?? "Saved" }, { kind: "saved", detail: "Saved founder" });
    },
    saveDraft: async (dr) => {
      await mutate((d) => ({ ...d, drafts: [dr, ...d.drafts.filter((x) => x.id !== dr.id)] }), (r) => r.saveDraft(dr));
      await setOutreach(dr.founder_id, { status: dr.status === "reviewed" ? "Reviewed" : dr.status === "test_sent" ? "Test sent" : "Draft created" }, { kind: "draft", detail: `Draft ${dr.status}` });
    },
    deleteDraft: async (id) => { await mutate((d) => ({ ...d, drafts: d.drafts.filter((x) => x.id !== id) }), (r) => r.deleteDraft(id)); },
    setOutreach,
    importDirectory: (d) => {
      if (user && !user.demo) { toast("In production, load data with `npm run seed` so every user shares it. Browser-only imports are demo-mode only.", "info"); return; } const m = mergeDirectories(imported, d); setImported(m); localStorage.setItem("azeel:imported", JSON.stringify(m)); },
    demoLogin: (name, email) => {
      const u: AuthUser = { id: "demo-" + email.toLowerCase().replace(/[^a-z0-9]/g, ""), email, name, verified: true, demo: true };
      localStorage.setItem("azeel:demo-user", JSON.stringify(u)); void attach(u);
    },
    signOut: async () => {
      if (user?.demo) { localStorage.removeItem("azeel:demo-user"); await attach(null); }
      else { await supabaseBrowser().auth.signOut(); }
    },
    deleteAccount: async () => {
      if (user?.demo) { await repo?.wipe(); localStorage.removeItem("azeel:demo-user"); await attach(null); return; }
      const res = await fetch("/api/account/delete", { method: "POST" });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Deletion failed");
      await supabaseBrowser().auth.signOut();
    },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
