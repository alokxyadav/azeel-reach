#!/usr/bin/env node
// Pre-deploy environment check. Usage: node scripts/preflight.mjs [--file .env.local] [--strict]
import { existsSync, readFileSync } from "node:fs";

const args = process.argv.slice(2);
const fileIdx = args.indexOf("--file");
const file = fileIdx >= 0 ? args[fileIdx + 1] : existsSync(".env.local") ? ".env.local" : null;
const strict = args.includes("--strict");
const env = { ...process.env };
if (file && existsSync(file)) {
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !line.trim().startsWith("#")) env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
  }
}
const out = []; let fail = 0, warn = 0;
const ok = (m) => out.push(`  ok    ${m}`); const bad = (m) => { fail++; out.push(`  FAIL  ${m}`); }; const wr = (m) => { warn++; out.push(`  warn  ${m}`); };

const url = env.NEXT_PUBLIC_SUPABASE_URL, anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY, svc = env.SUPABASE_SERVICE_ROLE_KEY, site = env.NEXT_PUBLIC_SITE_URL;
const demo = !url && !anon;
if (demo) wr("Supabase not configured: app will run in LOCAL DEMO MODE (not for production).");
else {
  if (!url || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)) bad("NEXT_PUBLIC_SUPABASE_URL must look like https://<ref>.supabase.co"); else ok("Supabase URL format");
  if (!anon) bad("NEXT_PUBLIC_SUPABASE_ANON_KEY missing"); else ok("anon key present");
  if (!svc) bad("SUPABASE_SERVICE_ROLE_KEY missing (needed for account deletion and seeding)"); else ok("service role key present");
  if (svc && anon && svc === anon) bad("service role key equals anon key: you pasted the wrong one");
}
if (!site) (demo ? wr("NEXT_PUBLIC_SITE_URL not set (defaults to http://localhost:3000)") : bad("NEXT_PUBLIC_SITE_URL missing")); else if (!demo && !/^https:\/\//.test(site)) strict ? bad("NEXT_PUBLIC_SITE_URL must be https in production") : wr("NEXT_PUBLIC_SITE_URL is not https"); else ok("site URL");
if (site && /localhost/.test(site) && !demo) wr("NEXT_PUBLIC_SITE_URL points to localhost");
if (!env.RESEND_API_KEY) wr("RESEND_API_KEY not set: test-sends will be simulated, not emailed."); else ok("Resend key present");
if (!env.OLLAMA_URL) wr("OLLAMA_URL not set: emails use the template fallback."); else ok("Ollama URL set (verify it is reachable from the server, not just your laptop)");
if (existsSync(".env") || existsSync(".env.local")) ok("env file found (make sure it is git-ignored)");

console.log(`Azeel Reach preflight${file ? ` (${file})` : ""}\n${out.join("\n")}\n\n${fail} failure(s), ${warn} warning(s).`);
process.exit(fail || (strict && warn && !demo) ? 1 : 0);
