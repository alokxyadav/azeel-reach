/**
 * Loads startups + founders into Supabase using the service-role key (bypasses RLS; never ship this key to the browser).
 *   npm run seed                      -> data/startups.json
 *   npm run seed -- path/to/file.csv|json -> a researched CSV or JSON (see data/template.csv)
 * Requires Node 22.6+ (type stripping) and: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY in the environment.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { importAny } from "../lib/directory.ts";
import { classifyEmail } from "../lib/emailVerify.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (e.g. `node --env-file=.env.local ...`)."); process.exit(1); }
const sb = createClient(url, key, { auth: { persistSession: false } });

const arg = process.argv[2];
const dir = arg ? importAny(readFileSync(arg, "utf8"), arg) : { directory: JSON.parse(readFileSync("data/startups.json", "utf8")), errors: [] as string[] };
dir.errors.forEach((e: string) => console.warn("warn:", e));
const { startups, founders } = dir.directory;

const check = async (label: string, p: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await p; if (error) { console.error(`${label}: ${error.message}`); process.exit(1); } };
await check("startups", sb.from("startups").upsert(startups.map((s: any) => ({ id: s.id, name: s.name, website: s.website, industry: s.industry, location: s.location, description: s.description, product: s.product, founded_year: s.founded_year, stage: s.stage, source_url: s.source_url, researched_on: s.researched_on, verification_status: s.verification }))));
await check("founders", sb.from("founders").upsert(founders.map((f: any) => ({ id: f.id, startup_id: f.startup_id, name: f.name, role: f.role, background: f.background, profile_url: f.profile_url, source_url: f.source_url, verification_status: f.verification, alma_mater: f.alma_mater ?? [], affinities: f.affinities ?? [] }))));

for (const f of founders.filter((x: any) => x.email)) {
  const { data, error } = await sb.from("founder_emails").upsert({ founder_id: f.id, email: f.email, source_url: f.email_source_url, listed_publicly: f.email_status === "publicly_listed" }, { onConflict: "founder_id,email" }).select("id").single();
  if (error) { console.error("founder_emails:", error.message); process.exit(1); }
  await check("email_verifications", sb.from("email_verifications").insert({ founder_email_id: data.id, level: classifyEmail({ email: f.email, sourceUrl: f.email_source_url }), detail: "Imported; no mailbox-level verification performed." }));
}
console.log(`Seeded ${startups.length} startups and ${founders.length} founders.`);
