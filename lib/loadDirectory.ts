import { getServerUser } from "./serverAuth";
import { isSupabaseConfigured } from "./supabase/env";
import { supabaseServer } from "./supabase/server";
import { seedDirectory } from "./seedDirectory";
import { classifyEmail } from "./emailVerify";
import type { Directory, EmailStatus, Founder, Startup } from "./types";

export async function loadDirectory(): Promise<Directory> {
  if (!isSupabaseConfigured() || !(await getServerUser())) return seedDirectory;
  try {
    const sb = await supabaseServer();
    const [s, f, e, v] = await Promise.all([
      sb.from("startups").select("*"), sb.from("founders").select("*"),
      sb.from("founder_emails").select("*"), sb.from("email_verifications").select("*").order("checked_at", { ascending: false }),
    ]);
    if (s.error || f.error || !s.data?.length) return seedDirectory;
    const emails = new Map((e.data ?? []).map((x) => [x.founder_id as string, x]));
    const level = new Map<string, EmailStatus>(); (v.data ?? []).forEach((x) => { if (!level.has(x.founder_email_id)) level.set(x.founder_email_id, x.level); });
    const startups: Startup[] = s.data.map((r) => ({ id: r.id, name: r.name, website: r.website, industry: r.industry, location: r.location, description: r.description,
      product: r.product, founded_year: r.founded_year, stage: r.stage, source_url: r.source_url, researched_on: r.researched_on, verification: r.verification_status }));
    const founders: Founder[] = f.data.map((r) => {
      const em = emails.get(r.id);
      return { id: r.id, startup_id: r.startup_id, name: r.name, role: r.role, background: r.background, profile_url: r.profile_url, email: em?.email ?? null,
        email_status: em ? (level.get(em.id) ?? classifyEmail({ email: em.email, sourceUrl: em.listed_publicly ? em.source_url : null })) : "unknown",
        email_source_url: em?.source_url ?? null, source_url: r.source_url, verification: r.verification_status,
        alma_mater: r.alma_mater ?? [], affinities: r.affinities ?? [] };
    });
    return { startups, founders, source: "supabase" };
  } catch { return seedDirectory; }
}

