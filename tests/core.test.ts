import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreMatch, rankAll, normaliseWeights } from "../lib/matching.ts";
import { parseCsv, toCsv, csvToObjects } from "../lib/csv.ts";
import { importCsv, exportCsv } from "../lib/directory.ts";
import { checkSyntax, classifyEmail, isDisposable } from "../lib/emailVerify.ts";
import { templateEmail, parseModelOutput } from "../lib/emailGen.ts";
import { checkTestSend } from "../lib/demoGuard.ts";
import { rateLimit } from "../lib/rateLimit.ts";
import { parseResumeText } from "../lib/resume.ts";
import { EMPTY_PROFILE, DEFAULT_WEIGHTS } from "../lib/types.ts";
import type { Founder, Profile, Startup } from "../lib/types.ts";

const startup: Startup = { id: "acme", name: "Acme AI", website: "https://acme.example", industry: "AI and ML", location: "Bengaluru",
  description: "Builds machine learning tools for fraud detection using Python.", product: "Fraud detection API", founded_year: null,
  stage: null, source_url: "https://acme.example/about", researched_on: "2026-12-01", verification: "public" };
const founder: Founder = { id: "acme-jo", startup_id: "acme", name: "Jo Rao", role: "Co-founder & CTO", background: "Ex-ML engineer",
  profile_url: null, email: null, email_status: "unknown", email_source_url: null, source_url: "https://acme.example/team", verification: "public" };
const profile: Profile = { ...EMPTY_PROFILE, full_name: "Asha Verma", email: "asha@uni.edu", college: "NIT Patna", graduation_year: 2027, location: "Bengaluru",
  skills: ["Python", "ML", "React"], interests: ["fraud detection"],
  projects: [{ name: "FraudWatch", description: "anomaly detection on card transactions", tech: ["Python", "scikit-learn"] }],
  experience: [{ role: "ML Intern", org: "Foo Labs", description: "built classifiers" }],
  preferences: { opportunity_types: ["Internship"], industries: ["AI and ML"], locations: ["Bengaluru"], stages: [] } };

test("matching is explainable and bounded", () => {
  const m = scoreMatch(profile, startup, founder);
  assert.ok(m.score > 50 && m.score <= 100, `score ${m.score}`);
  assert.ok(m.overlapping_skills.includes("Python") && m.overlapping_skills.includes("ML"));
  assert.ok(!m.overlapping_skills.includes("React"));
  assert.deepEqual(m.relevant_projects, ["FraudWatch"]);
  assert.ok(m.reasons.length >= 3);
});
test("irrelevant profile scores lower; weights normalise", () => {
  const other: Profile = { ...profile, skills: ["Solidity"], projects: [], experience: [], interests: [], preferences: { ...profile.preferences, industries: ["FinTech"], locations: ["Delhi"] }, location: "Delhi" };
  assert.ok(scoreMatch(other, startup, founder).score < scoreMatch(profile, startup, founder).score);
  const w = normaliseWeights({ skills: 3, industry: 2, experience: 2, product: 1.5, role: 1, location: 0.5 });
  assert.ok(Math.abs(Object.values(w).reduce((a, b) => a + b, 0) - 100) < 1e-9);
  assert.deepEqual(normaliseWeights({ skills: 0, industry: 0, experience: 0, product: 0, role: 0, location: 0 }), DEFAULT_WEIGHTS);
  assert.equal(rankAll(profile, [startup], [founder]).length, 1);
});
test("csv round trip and formula-injection guard", () => {
  const rows = parseCsv('a,b\n"x, y","he said ""hi"""\n');
  assert.deepEqual(rows[1], ["x, y", 'he said "hi"']);
  assert.ok(toCsv([["=SUM(A1)"]]).startsWith("'="));
  assert.equal(csvToObjects("A,B\n1,2")[0].b, "2");
});
test("import requires sources and never upgrades email status", () => {
  const head = "startup_name,website,industry,location,description,product,founded_year,stage,startup_source_url,researched_on,startup_verification,founder_name,founder_role,founder_background,founder_profile_url,founder_source_url,founder_verification,public_email,email_source_url";
  const ok = `${head}\nAcme,https://a.example,AI and ML,Bengaluru,d,p,2020,Seed,https://a.example/about,2026-12-01,public,Jo Rao,CTO,,,https://a.example/team,public,hello@a.example,https://a.example/contact`;
  const r = importCsv(ok);
  assert.equal(r.directory.founders[0].email_status, "publicly_listed");
  const noSrc = importCsv(`${head}\nAcme,https://a.example,AI and ML,x,d,p,,,,,,Jo,CTO,,,https://a.example/team,,jo@a.example,`);
  assert.match(noSrc.errors.join(" "), /source_url/);
  const noEmailSrc = importCsv(`${head}\nAcme,https://a.example,AI and ML,x,d,p,,,https://a.example,,,Jo,CTO,,,https://a.example/team,,jo@a.example,`);
  assert.equal(noEmailSrc.directory.founders[0].email_status, "unverified");
  assert.ok(exportCsv(r.directory).includes("hello@a.example"));
});
test("email ladder never labels guesses as verified", () => {
  assert.equal(checkSyntax("a@b.co"), true); assert.equal(checkSyntax("a@b"), false);
  assert.equal(classifyEmail({ email: "a@b.co" }), "syntax_valid");
  assert.equal(classifyEmail({ email: "a@b.co", mx: true }), "mx_checked");
  assert.equal(classifyEmail({ email: "a@b.co", mx: false }), "invalid");
  assert.equal(classifyEmail({ email: "a@b.co", sourceUrl: "https://b.co/contact" }), "publicly_listed");
  assert.equal(classifyEmail({ email: null }), "unknown");
  assert.equal(isDisposable("x@mailinator.com"), true);
});
test("template email only uses profile facts", () => {
  const r = templateEmail(profile, startup, founder, { opportunity: "Internship", tone: "professional", matchedSkills: ["Python"], relevantProjects: ["FraudWatch"] });
  assert.match(r.body, /Dear Jo,/); assert.match(r.body, /FraudWatch/); assert.match(r.body, /internship/i);
  assert.ok(!/years of experience|award|startup of the year/i.test(r.body));
  assert.equal(r.engine, "template");
  assert.equal(parseModelOutput("garbage", profile), null);
  assert.ok(parseModelOutput(JSON.stringify({ subject: "Hi", body: "Dear Jo, I am Asha, a student at NIT Patna with Python skills. Could we talk about internships?" }), profile));
});
test("demo guard blocks everything except own verified address", () => {
  const base = { userEmail: "asha@uni.edu", userEmailVerified: true, founderEmails: ["jo@acme.example"] };
  assert.equal(checkTestSend({ ...base }).allowed, true);
  assert.equal(checkTestSend({ ...base, requestedTo: "ASHA@uni.edu" }).allowed, true);
  assert.equal(checkTestSend({ ...base, requestedTo: "jo@acme.example" }).allowed, false);
  assert.equal(checkTestSend({ ...base, userEmailVerified: false }).allowed, false);
  assert.equal(checkTestSend({ ...base, recipientCount: 2 }).allowed, false);
  assert.equal(checkTestSend({ ...base, userEmail: "jo@acme.example" }).allowed, false);
});
test("rate limiter", () => {
  const k = "t" + Math.random();
  assert.ok(rateLimit(k, 2, 1000, 0).ok); assert.ok(rateLimit(k, 2, 1000, 1).ok);
  assert.equal(rateLimit(k, 2, 1000, 2).ok, false); assert.ok(rateLimit(k, 2, 1000, 1001).ok);
});
test("resume parser suggests only skills present in text", () => {
  const p = parseResumeText("Asha Verma\nasha@uni.edu\nEducation\nNIT Patna, B.Tech 2023 - 2027\nSkills\nPython, React, Docker\nProjects\nFraudWatch | Python\n- Anomaly detection on card data\nInterests\nAI, Fintech");
  assert.equal(p.full_name, "Asha Verma"); assert.equal(p.email, "asha@uni.edu"); assert.equal(p.graduation_year, 2027);
  assert.deepEqual(p.skills, ["Python", "React", "Docker"]); assert.equal(p.projects?.[0].name, "FraudWatch");
});

import { safeNext, oauthMessage, safeAvatar } from "../lib/nav.ts";
test("safeNext blocks open redirects", () => {
  assert.equal(safeNext("/discover"), "/discover");
  assert.equal(safeNext("//evil.com"), "/dashboard");
  assert.equal(safeNext("https://evil.com"), "/dashboard");
  assert.equal(safeNext("/\\evil.com"), "/dashboard");
  assert.equal(safeNext("%2F%2Fevil.com"), "/dashboard");
  assert.equal(safeNext("/login"), "/dashboard");
  assert.equal(safeNext(null), "/dashboard");
  assert.equal(safeNext("%2Fcompose%2Fx"), "/compose/x");
});
test("oauth messages and avatar allow-list", () => {
  assert.match(oauthMessage("access_denied"), /cancelled/);
  assert.equal(oauthMessage(null), "");
  assert.ok(oauthMessage("weird"));
  assert.equal(safeAvatar("https://lh3.googleusercontent.com/a/x"), "https://lh3.googleusercontent.com/a/x");
  assert.equal(safeAvatar("https://evil.com/x.png"), undefined);
  assert.equal(safeAvatar("javascript:alert(1)"), undefined);
});

import { findConnections, sameInstitution } from "../lib/connections.ts";
test("connections come only from data present on both sides", () => {
  const f2: Founder = { ...founder, alma_mater: ["National Institute of Technology Patna", "IIT Madras"], affinities: ["Cricket", "Open source"] };
  const p2: Profile = { ...profile, college: "NIT Patna", hometown: "Patna", activities: ["cricket"], interests: ["Chess"] };
  const c = findConnections(p2, startup, f2);
  assert.ok(c.includes("Cricket"));
  assert.ok(!c.includes("Chess"));
  assert.equal(sameInstitution("IIT Madras", "IIT Bombay"), false);
  assert.equal(sameInstitution("NIT Patna", "National Institute of Technology Patna"), true);
  assert.deepEqual(findConnections(p2, startup, founder), []); // founder has no sourced affinities -> nothing claimed
  const m = scoreMatch(p2, startup, f2); assert.ok(m.connections.length >= 1 && m.reasons.some((r) => /in common/.test(r)));
});
test("follow-up and thank-you templates add no new claims; connection hook is conditional", () => {
  const fu = templateEmail(profile, startup, founder, { opportunity: "Internship", tone: "professional", stage: "follow_up" });
  assert.match(fu.body, /follow up/i); assert.ok(!/FraudWatch/.test(fu.body));
  const ty = templateEmail(profile, startup, founder, { opportunity: "Internship", tone: "warm", stage: "thank_you" });
  assert.match(ty.subject, /Thank you/);
  const c = templateEmail(profile, startup, founder, { opportunity: "Internship", tone: "professional", connection: "Cricket" });
  assert.match(c.body, /share a connection: Cricket/);
  assert.ok(!/share a connection/.test(templateEmail(profile, startup, founder, { opportunity: "Internship", tone: "professional" }).body));
});
