import type { EmailDraft, Founder, Opportunity, Profile, Startup, Tone } from "./types";
import { dedupe } from "./text.ts";

export type Stage = "first" | "follow_up" | "thank_you";
export interface GenOptions { opportunity: Opportunity; tone: Tone; short?: boolean; matchedSkills?: string[]; relevantProjects?: string[]; connection?: string; stage?: Stage; }
export interface GenResult { subject: string; body: string; engine: EmailDraft["engine"]; notes: string[]; }

const first = (n: string) => n.trim().split(/\s+/)[0] ?? n;

const ASK: Record<Opportunity, string> = {
  "Internship": "I'm looking for an internship and would value a short conversation, or guidance on whether there is a suitable opening.",
  "Full-time job": "I'm exploring full-time roles and would value 15 minutes to learn whether there is a fit with your team.",
  "Research collaboration": "I'd welcome the chance to discuss whether a research collaboration could be useful to your team.",
  "Professional networking": "I'd appreciate the chance to connect and learn from your experience building the company.",
};
const SUBJECT: Record<Opportunity, (p: Profile, s: Startup) => string> = {
  "Internship": (p, s) => `Internship enquiry: ${p.full_name} (${s.name})`,
  "Full-time job": (p, s) => `Full-time role enquiry: ${p.full_name} (${s.name})`,
  "Research collaboration": (_p, s) => `Research collaboration enquiry: ${s.name}`,
  "Professional networking": (_p, s) => `Introduction: ${s.name}`,
};
const GREET: Record<Tone, (n: string) => string> = {
  professional: (n) => `Dear ${n},`, warm: (n) => `Hi ${n},`, direct: (n) => `Hi ${n},`,
};
const CLOSE: Record<Tone, string> = { professional: "Kind regards,", warm: "Warm regards,", direct: "Thanks,"};

/** Deterministic, fact-bound fallback. Only uses fields that exist in the profile and directory record. */
export function templateEmail(p: Profile, s: Startup, f: Founder, o: GenOptions): GenResult {
  if (o.stage === "follow_up" || o.stage === "thank_you") {
    const t = o.stage === "follow_up";
    return { subject: t ? `Following up: ${p.full_name} (${s.name})` : `Thank you, ${first(f.name)}`, engine: "template", notes: ["Short template: no new claims added."],
      body: [GREET[o.tone](first(f.name)), "", t ? `I wrote a few days ago about ${o.opportunity === "Internship" ? "an internship" : "an opportunity"} at ${s.name} and wanted to follow up in case my note got buried. I understand you are busy, and a short reply either way would be very helpful.`
        : `Thank you for taking the time to speak with me. I appreciated your perspective on ${s.name} and will keep your advice in mind.`, "", CLOSE[o.tone], p.full_name].join("\n") };
  }
  const skills = dedupe(o.matchedSkills?.length ? o.matchedSkills : p.skills).slice(0, 4);
  const proj = (o.relevantProjects?.length ? p.projects.filter((x) => o.relevantProjects!.includes(x.name)) : p.projects)[0];
  const exp = p.experience[0];
  const notes: string[] = [];
  const intro = [p.full_name, p.college ? `a ${p.graduation_year ? p.graduation_year + " " : ""}student at ${p.college}` : ""].filter(Boolean);
  const lines: string[] = [GREET[o.tone](first(f.name)), ""];
  lines.push(`I'm ${intro[0]}${intro[1] ? `, ${intro[1]}` : ""}.`);
  if (o.connection) { lines.push(`I noticed we share a connection: ${o.connection}.`); notes.push(`Shared connection mentioned: ${o.connection} (present in both your profile and the founder's sourced record).`); }
  const what = s.product || s.description;
  if (what) { lines.push(`I came across ${s.name} while researching ${s.industry} startups in India, and ${what.charAt(0).toLowerCase() + what.slice(1).replace(/\.$/, "")} stood out to me.`); notes.push("Company line uses the product/description stored for this startup."); }
  const bg: string[] = [];
  if (skills.length) { bg.push(`I work with ${skills.join(", ")}`); notes.push(`Skills mentioned: ${skills.join(", ")} (from your profile).`); }
  if (proj) { bg.push(`built ${proj.name}${proj.description ? `, ${proj.description.replace(/\.$/, "")}` : ""}`); notes.push(`Project mentioned: ${proj.name} (from your profile).`); }
  if (!o.short && exp) { bg.push(`and have experience as ${exp.role} at ${exp.org}`); notes.push(`Experience mentioned: ${exp.role} at ${exp.org}.`); }
  if (bg.length) lines.push(`${bg.join(", ")}.`.replace(", and have", " and have"));
  lines.push(ASK[o.opportunity]);
  if (!o.short) lines.push("Happy to share my CV or any further detail that would help.");
  lines.push("", CLOSE[o.tone], p.full_name, [p.college, p.email].filter(Boolean).join(" | "));
  return { subject: SUBJECT[o.opportunity](p, s), body: lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n"), engine: "template", notes };
}

export function buildPrompt(p: Profile, s: Startup, f: Founder, o: GenOptions): string {
  return [
    "Write a short cold email (max 120 words) from a student/job seeker to a startup founder in India.",
    "STRICT RULES: use ONLY the facts below. Do not invent achievements, numbers, mutual connections, or claims about the company. No flattery, no filler. One clear, polite request. Plain text.",
    'Return JSON only: {"subject": string, "body": string}.',
    `Tone: ${o.tone}. Opportunity: ${o.opportunity}.${o.short ? " Keep it under 80 words." : ""}`,
    `SENDER: ${p.full_name}; ${p.college} ${p.graduation_year ?? ""}; skills: ${p.skills.join(", ")}; projects: ${p.projects.map((x) => `${x.name} (${x.description})`).join("; ")}; experience: ${p.experience.map((x) => `${x.role} at ${x.org}`).join("; ")}.`,
    `RECIPIENT: ${f.name}, ${f.role} at ${s.name}. Background: ${f.background || "n/a"}.`,
    `COMPANY: ${s.name}; ${s.industry}; ${s.product}; ${s.description}`,
    `SHARED CONNECTION: ${o.connection ?? "none: do not claim any"}.`,
    `STAGE: ${o.stage ?? "first"} email.`,
    `OVERLAP: skills ${(o.matchedSkills ?? []).join(", ") || "n/a"}; projects ${(o.relevantProjects ?? []).join(", ") || "n/a"}.`,
  ].join("\n");
}

/** Parses and sanity-checks model output; returns null to trigger template fallback. */
export function parseModelOutput(raw: string, p: Profile): { subject: string; body: string } | null {
  try {
    const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
    const o = JSON.parse(json) as { subject?: unknown; body?: unknown };
    if (typeof o.subject !== "string" || typeof o.body !== "string") return null;
    const body = o.body.trim();
    if (body.length < 60 || body.length > 1400 || !body.includes(p.full_name.split(" ")[0])) return null;
    return { subject: o.subject.trim().slice(0, 140), body };
  } catch { return null; }
}

export function shorten(body: string): string {
  const keep = body.split("\n").filter((l) => !/share my CV|further detail/i.test(l));
  return keep.join("\n");
}
