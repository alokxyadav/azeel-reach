import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { importCsv, importJson, importAny, exportCsv, isHttpUrl, MAX_IMPORT_ROWS } from "../lib/directory.ts";

const HEAD = "startup_name,website,industry,location,description,product,founded_year,stage,startup_source_url,researched_on,startup_verification,founder_name,founder_role,founder_background,founder_profile_url,founder_source_url,founder_verification,public_email,email_source_url,founder_alma_mater,founder_affinities";
const row = (o: Partial<Record<string, string>>) => {
  const d: Record<string, string> = { n: "Acme", w: "https://acme.in", ind: "SaaS", sid: "https://acme.in/about", fn: "Jane Doe", fsrc: "https://acme.in/team", prof: "", em: "", emsrc: "", ...o };
  return `${d.n},${d.w},${d.ind},Pune,desc,prod,2020,Seed,${d.sid},2026-12-06,public,${d.fn},CEO,,${d.prof},${d.fsrc},public,${d.em},${d.emsrc},IIT Madras,`;
};

test("isHttpUrl accepts http(s) only", () => {
  assert.equal(isHttpUrl("https://a.com/x"), true);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  assert.equal(isHttpUrl("data:text/html,x"), false);
  assert.equal(isHttpUrl(""), false);
  assert.equal(isHttpUrl(null), false);
});

test("CSV import rejects non-http website (XSS via href) and drops bad profile URL", () => {
  const r = importCsv([HEAD, row({ w: "javascript:alert(1)" }), row({ n: "Beta", prof: "javascript:void(0)" })].join("\n"));
  assert.equal(r.directory.startups.length, 1);
  assert.equal(r.directory.startups[0].name, "Beta");
  assert.equal(r.directory.founders[0].profile_url, null);
  assert.ok(r.errors.some((e) => /website must be/.test(e)));
});

test("email without an http(s) source URL is never marked publicly_listed", () => {
  const r = importCsv([HEAD, row({ em: "hello@acme.in", emsrc: "javascript:x" })].join("\n"));
  assert.equal(r.directory.founders[0].email_status, "unverified");
  assert.equal(r.directory.founders[0].email_source_url, null);
  const ok = importCsv([HEAD, row({ em: "hello@acme.in", emsrc: "https://acme.in/contact" })].join("\n"));
  assert.equal(ok.directory.founders[0].email_status, "publicly_listed");
});

test("rows without a source URL are rejected", () => {
  const r = importCsv([HEAD, row({ sid: "" })].join("\n"));
  assert.equal(r.directory.startups.length, 0);
});

test("row limit is enforced", () => {
  const rows = Array.from({ length: MAX_IMPORT_ROWS + 1 }, (_, i) => row({ n: `Co${i}` }));
  const r = importCsv([HEAD, ...rows].join("\n"));
  assert.equal(r.directory.startups.length, 0);
  assert.ok(r.errors[0].includes("Too many rows"));
});

test("the shipped data/startups.json imports through JSON with zero errors and round-trips", () => {
  const text = readFileSync("data/startups.json", "utf8");
  const raw = JSON.parse(text);
  const r = importJson(text);
  assert.deepEqual(r.errors, []);
  assert.equal(r.directory.startups.length, raw.startups.length);
  assert.equal(r.directory.founders.length, raw.founders.length);
  const csv = importCsv(exportCsv(r.directory));
  assert.equal(csv.directory.founders.length, raw.founders.length);
});

test("JSON import reports orphan founders and bad shapes", () => {
  const bad = importJson(JSON.stringify({ startups: [], founders: [] }));
  assert.equal(bad.directory.startups.length, 0);
  assert.equal(importJson("not json").errors[0], "Invalid JSON file.");
  assert.ok(importJson("[]").errors[0].includes("startups"));
  const s = { id: "a", name: "A", website: "https://a.in", industry: "SaaS", location: "X", source_url: "https://a.in/about", verification: "public" };
  const r = importJson(JSON.stringify({ startups: [s], founders: [{ startup_id: "zzz", name: "Ghost", source_url: "https://a.in" }] }));
  assert.equal(r.directory.startups.length, 1);
  assert.ok(r.errors.some((e) => e.includes("Ghost")));
});

test("importAny routes by extension and by content", () => {
  const j = JSON.stringify({ startups: [{ name: "A", website: "https://a.in", source_url: "https://a.in/x" }], founders: [] });
  assert.equal(importAny(j, "x.json").directory.startups.length, 1);
  assert.equal(importAny(j).directory.startups.length, 1);
  assert.equal(importAny([HEAD, row({})].join("\n"), "x.csv").directory.startups.length, 1);
});
