import type { Founder, MatchResult, Profile, Startup, Weights } from "./types";
import { DEFAULT_WEIGHTS } from "./types.ts";
import { canon, tokens } from "./text.ts";
import { findConnections } from "./connections.ts";

const ROLE_FIT: Array<[RegExp, number]> = [
  [/\b(cto|chief technology|head of engineering|vp engineering|engineering)\b/i, 1],
  [/\b(co-?founder|founder|ceo|chief executive)\b/i, 0.8],
  [/\b(head of|director|vp|lead|manager|recruit|talent|people|hr)\b/i, 0.7],
];

function clamp(n: number) { return Math.max(0, Math.min(100, n)); }

export function normaliseWeights(w: Weights): Weights {
  const total = Object.values(w).reduce((a, b) => a + Math.max(0, b), 0);
  if (total <= 0) return DEFAULT_WEIGHTS;
  const out = {} as Weights;
  (Object.keys(w) as (keyof Weights)[]).forEach((k) => { out[k] = (Math.max(0, w[k]) / total) * 100; });
  return out;
}

/** Everything the startup/founder text says, as a set of canonical tokens. */
function textBag(...parts: string[]): Set<string> {
  const bag = new Set<string>();
  for (const p of parts) {
    const toks = tokens(p);
    toks.forEach((t) => bag.add(canon(t)));
    for (let i = 0; i < toks.length - 1; i++) bag.add(canon(`${toks[i]} ${toks[i + 1]}`));
  }
  return bag;
}
function termHit(term: string, bag: Set<string>): boolean {
  const c = canon(term);
  if (bag.has(c)) return true;
  const parts = tokens(c);
  return parts.length > 1 && parts.every((p) => bag.has(canon(p)));
}

export function scoreMatch(profile: Profile, startup: Startup, founder: Founder, weights: Weights = profile.weights): MatchResult {
  const w = normaliseWeights(weights);
  const bag = textBag(startup.description, startup.product, startup.name, founder.background, founder.role);

  // Skills (30%): share of the user's skills that appear in startup/founder text.
  const overlapping = profile.skills.filter((s) => termHit(s, bag));
  const skills = profile.skills.length ? clamp((overlapping.length / Math.min(profile.skills.length, 6)) * 100) : 0;

  // Industry (20%)
  const prefInd = profile.preferences.industries;
  const interestHit = profile.interests.some((i) => termHit(i, bag));
  const industry = prefInd.includes(startup.industry) ? 100 : interestHit ? 60 : prefInd.length === 0 ? 30 : 0;

  // Projects and experience (20%)
  const relevant: string[] = [];
  profile.projects.forEach((p) => {
    const hit = termHit(p.name, bag) || p.tech.some((t) => termHit(t, bag)) || tokens(p.description).some((t) => bag.has(canon(t)) && t.length > 4);
    if (hit) relevant.push(p.name);
  });
  const expHit = profile.experience.filter((e) => tokens(`${e.role} ${e.description}`).some((t) => t.length > 4 && bag.has(canon(t)))).length;
  const experience = clamp(relevant.length * 50 + expHit * 25);

  // Company/product (15%): interests + skills against the product text only.
  const prodBag = textBag(startup.product, startup.description);
  const prodHits = [...profile.interests, ...profile.skills].filter((t) => termHit(t, prodBag)).length;
  const product = clamp(prodHits * 25);

  // Role/opportunity compatibility (10%)
  const fit = ROLE_FIT.find(([re]) => re.test(founder.role))?.[1] ?? 0.4;
  const wantsResearch = profile.preferences.opportunity_types.includes("Research collaboration");
  const role = clamp(fit * 100 + (wantsResearch && /research|scientist|ai/i.test(founder.role + startup.industry) ? 10 : 0));

  // Location (5%)
  const prefLoc = [...profile.preferences.locations, profile.location].filter(Boolean).map((l) => l.toLowerCase());
  const loc = startup.location.toLowerCase();
  const location = prefLoc.length === 0 ? 50 : prefLoc.some((l) => loc.includes(l) || l.includes("remote")) ? 100 : 0;

  const breakdown = { skills, industry, experience, product, role, location };
  const score = Math.round(
    (skills * w.skills + industry * w.industry + experience * w.experience + product * w.product + role * w.role + location * w.location) / 100,
  );

  const reasons: string[] = [];
  reasons.push(`${startup.name} works in ${startup.industry}${startup.product ? `: ${startup.product}` : ""}.`);
  if (prefInd.includes(startup.industry)) reasons.push(`Matches your preferred industry (${startup.industry}).`);
  if (overlapping.length) reasons.push(`Your skills that appear in their public description: ${overlapping.join(", ")}.`);
  if (relevant.length) reasons.push(`Your project${relevant.length > 1 ? "s" : ""} ${relevant.join(", ")} relate to their domain.`);
  reasons.push(`${founder.name} (${founder.role}) is a ${fit >= 0.8 ? "senior decision-maker likely to see your note" : "plausible point of contact"}.`);
  if (location === 100 && profile.location) reasons.push(`Location fits your preference (${startup.location}).`);

  const connections = findConnections(profile, startup, founder);
  if (connections.length) reasons.splice(1, 0, `You have this in common with ${founder.name}: ${connections.join(", ")}.`);
  return {
    founder_id: founder.id, startup_id: startup.id, score, breakdown, reasons, connections,
    overlapping_skills: overlapping, relevant_projects: relevant,
  };
}

export function rankAll(profile: Profile, startups: Startup[], founders: Founder[]): MatchResult[] {
  const byId = new Map(startups.map((s) => [s.id, s]));
  return founders
    .map((f) => { const s = byId.get(f.startup_id); return s ? scoreMatch(profile, s, f) : null; })
    .filter((m): m is MatchResult => m !== null)
    .sort((a, b) => b.score - a.score);
}
