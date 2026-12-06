import type { Founder, Profile, Startup } from "./types";
import { canon, norm } from "./text.ts";

const clean = (s: string) => norm(s).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const STOPWORDS = new Set(["of", "the", "and", "institute", "university", "college", "technology", "school", "engineering"]);
/** Common Indian institute abbreviations, expanded so "NIT Patna" matches "National Institute of Technology Patna". */
const ACRONYMS: Record<string, string> = {
  nit: "national institute technology", iit: "indian institute technology", iiit: "indian institute information technology",
  iim: "indian institute management", iisc: "indian institute science", bits: "birla institute technology science",
};
const sig = (s: string) => clean(s).split(" ").flatMap((w) => (ACRONYMS[w] ?? w).split(" ")).filter((w) => w && !STOPWORDS.has(w));

/** Same institution if one name's significant words are all contained in the other ("NIT Patna" ~ "National Institute of Technology Patna" needs the common token set). */
export function sameInstitution(a: string, b: string): boolean {
  const x = sig(a), y = sig(b); if (!x.length || !y.length) return false;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return s.every((w) => l.includes(w));
}

/**
 * Shared connections between a user and a founder. Only facts present in the user's profile AND the founder's
 * sourced record are returned; nothing is inferred. Each item is a short human label.
 */
export function findConnections(p: Profile, s: Startup, f: Founder): string[] {
  const out: string[] = [];
  const edu = [...(f.alma_mater ?? [])];
  if (p.college && edu.some((e) => sameInstitution(e, p.college))) out.push(p.college);
  if (p.high_school && edu.some((e) => sameInstitution(e, p.high_school))) out.push(p.high_school);
  const aff = f.affinities ?? [];
  const mine = [p.hometown, ...p.activities, ...p.interests].filter(Boolean);
  for (const m of mine) { const hit = aff.find((a) => canon(a) === canon(m) || clean(a) === clean(m)); if (hit && !out.some((o) => clean(o) === clean(hit))) out.push(hit); }
  if (p.hometown && clean(s.location).includes(clean(p.hometown))) out.push(`${p.hometown} (company location)`);
  return out;
}
