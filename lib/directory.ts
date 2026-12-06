import type { Directory, EmailStatus, Founder, Industry, Startup, Verification } from "./types";
import { INDUSTRIES } from "./types.ts";
import { csvToObjects, toCsv } from "./csv.ts";
import { checkSyntax } from "./emailVerify.ts";

const VERIF: Verification[] = ["verified", "public", "inferred", "unverified"];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CSV_HEADERS = [
  "startup_name", "website", "industry", "location", "description", "product", "founded_year", "stage",
  "startup_source_url", "researched_on", "startup_verification",
  "founder_name", "founder_role", "founder_background", "founder_profile_url", "founder_source_url",
  "founder_verification", "public_email", "email_source_url", "founder_alma_mater", "founder_affinities",
];

export interface ImportResult { directory: Directory; errors: string[]; }

/** Import limits protect the browser and the database from accidental or hostile files. */
export const MAX_IMPORT_BYTES = 2_000_000;
export const MAX_IMPORT_ROWS = 2_000;

/** Only http(s) URLs may be stored: values are rendered as links, so `javascript:` and `data:` must never get in. */
export const isHttpUrl = (s: unknown): s is string => {
  if (typeof s !== "string") return false;
  try { const u = new URL(s.trim()); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; }
};

/** Validates and converts CSV text to records. Rejects rows without a source URL: no source, no record. */
export function importCsv(text: string): ImportResult {
  if (text.length > MAX_IMPORT_BYTES) return emptyResult(`File is larger than ${MAX_IMPORT_BYTES / 1_000_000} MB; split it into smaller files.`);
  return importRows(csvToObjects(text));
}

function emptyResult(error: string): ImportResult { return { directory: { startups: [], founders: [], source: "seed" }, errors: [error] }; }

/** Shared validation for every import format (CSV and JSON both end up here). */
export function importRows(rows: Record<string, string>[]): ImportResult {
  if (rows.length > MAX_IMPORT_ROWS) return emptyResult(`Too many rows (${rows.length}); the limit is ${MAX_IMPORT_ROWS} per import.`);
  const startups = new Map<string, Startup>(); const founders: Founder[] = []; const errors: string[] = [];
  rows.forEach((r, i) => {
    const line = i + 2;
    if (!r.startup_name || !r.website) return void errors.push(`Row ${line}: startup_name and website are required.`);
    if (!isHttpUrl(r.website)) return void errors.push(`Row ${line}: website must be an http(s) URL.`);
    if (!/^https?:\/\//i.test(r.startup_source_url ?? "")) return void errors.push(`Row ${line}: startup_source_url must be an http(s) URL.`);
    const id = slug(r.startup_name);
    if (!startups.has(id)) {
      const industry = (INDUSTRIES as readonly string[]).includes(r.industry) ? (r.industry as Industry) : "Other";
      const v = VERIF.includes(r.startup_verification as Verification) ? (r.startup_verification as Verification) : "unverified";
      startups.set(id, {
        id, name: r.startup_name, website: r.website, industry, location: r.location || "India",
        description: r.description || "", product: r.product || "",
        founded_year: /^\d{4}$/.test(r.founded_year) ? Number(r.founded_year) : null,
        stage: r.stage || null, source_url: r.startup_source_url, researched_on: r.researched_on || null, verification: v,
      });
    }
    if (r.founder_name) {
      if (!/^https?:\/\//i.test(r.founder_source_url ?? "")) return void errors.push(`Row ${line}: founder_source_url required for founder ${r.founder_name}.`);
      const emailSrc = isHttpUrl(r.email_source_url) ? r.email_source_url : null;
      const profileUrl = isHttpUrl(r.founder_profile_url) ? r.founder_profile_url : null;
      if (r.founder_profile_url && !profileUrl) errors.push(`Row ${line}: founder_profile_url ignored (not an http(s) URL).`);
      const email = r.public_email || null;
      let status: EmailStatus = "unknown";
      if (email) {
        if (!checkSyntax(email)) status = "invalid";
        else if (emailSrc) status = "publicly_listed";
        else { status = "unverified"; errors.push(`Row ${line}: email has no source URL, kept as "unverified".`); }
      }
      const v = VERIF.includes(r.founder_verification as Verification) ? (r.founder_verification as Verification) : "unverified";
      founders.push({
        id: `${id}-${slug(r.founder_name)}`, startup_id: id, name: r.founder_name, role: r.founder_role || "Founder",
        background: r.founder_background || "", profile_url: profileUrl, email,
        email_status: status, email_source_url: emailSrc, source_url: r.founder_source_url, verification: v,
        alma_mater: (r.founder_alma_mater || "").split(";").map((x) => x.trim()).filter(Boolean), affinities: (r.founder_affinities || "").split(";").map((x) => x.trim()).filter(Boolean),
      });
    }
  });
  return { directory: { startups: [...startups.values()], founders, source: "seed" }, errors };
}

export function exportCsv(d: Directory): string {
  const sm = new Map(d.startups.map((s) => [s.id, s]));
  const rows: (string | number | null)[][] = [CSV_HEADERS];
  d.founders.forEach((f) => {
    const s = sm.get(f.startup_id); if (!s) return;
    rows.push([s.name, s.website, s.industry, s.location, s.description, s.product, s.founded_year, s.stage, s.source_url,
      s.researched_on, s.verification, f.name, f.role, f.background, f.profile_url, f.source_url, f.verification, f.email, f.email_source_url,
      (f.alma_mater ?? []).join("; "), (f.affinities ?? []).join("; ")]);
  });
  return toCsv(rows);
}

export function mergeDirectories(a: Directory, b: Directory): Directory {
  const s = new Map(a.startups.map((x) => [x.id, x])); b.startups.forEach((x) => s.set(x.id, x));
  const f = new Map(a.founders.map((x) => [x.id, x])); b.founders.forEach((x) => f.set(x.id, x));
  return { startups: [...s.values()], founders: [...f.values()], source: a.source };
}

const str = (v: unknown): string => (v == null ? "" : Array.isArray(v) ? v.map(String).join(";") : String(v));

/** Imports the same JSON shape as data/startups.json ({ startups: [...], founders: [...] }) through the same validation as CSV. */
export function importJson(text: string): ImportResult {
  if (text.length > MAX_IMPORT_BYTES) return emptyResult(`File is larger than ${MAX_IMPORT_BYTES / 1_000_000} MB; split it into smaller files.`);
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return emptyResult("Invalid JSON file."); }
  const o = raw as { startups?: unknown; founders?: unknown } | null;
  if (!o || !Array.isArray(o.startups)) return emptyResult('JSON must look like { "startups": [...], "founders": [...] }.');
  const errors: string[] = []; const rows: Record<string, string>[] = [];
  const founders = (Array.isArray(o.founders) ? o.founders : []) as Record<string, unknown>[];
  const used = new Set<number>();
  (o.startups as Record<string, unknown>[]).forEach((s, i) => {
    if (!s || typeof s !== "object") return void errors.push(`startups[${i}]: not an object.`);
    const sid = str(s.id) || slug(str(s.name));
    const base: Record<string, string> = {
      startup_name: str(s.name), website: str(s.website), industry: str(s.industry), location: str(s.location), description: str(s.description),
      product: str(s.product), founded_year: str(s.founded_year), stage: str(s.stage), startup_source_url: str(s.source_url),
      researched_on: str(s.researched_on), startup_verification: str(s.verification),
    };
    const mine = founders.map((f, k) => [f, k] as const).filter(([f]) => f && str(f.startup_id) === sid);
    if (mine.length === 0) rows.push(base);
    mine.forEach(([f, k]) => { used.add(k); rows.push({ ...base, founder_name: str(f.name), founder_role: str(f.role), founder_background: str(f.background),
      founder_profile_url: str(f.profile_url), founder_source_url: str(f.source_url), founder_verification: str(f.verification), public_email: str(f.email),
      email_source_url: str(f.email_source_url), founder_alma_mater: str(f.alma_mater), founder_affinities: str(f.affinities) }); });
  });
  founders.forEach((f, k) => { if (!used.has(k)) errors.push(`founders[${k}] (${str(f?.name)}): startup_id "${str(f?.startup_id)}" matches no startup; skipped.`); });
  const r = importRows(rows);
  return { directory: r.directory, errors: [...errors, ...r.errors] };
}

/** Picks the parser from the file name, falling back to content sniffing. */
export function importAny(text: string, fileName = ""): ImportResult {
  const n = fileName.toLowerCase();
  if (n.endsWith(".json") || (!n.endsWith(".csv") && text.trimStart().startsWith("{"))) return importJson(text);
  return importCsv(text);
}
