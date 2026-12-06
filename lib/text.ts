const STOP = new Set(("a an and are as at be by for from has have in into is it its of on or that the to with we our your you i my " +
  "build built building using use used based new more help helps helping company startup platform product products solutions").split(" "));

export function tokens(s: string): string[] {
  return (s.toLowerCase().match(/[a-z0-9+#.]{2,}/g) ?? []).map((t) => t.replace(/\.+$/, "")).filter((t) => t && !STOP.has(t));
}
export function norm(s: string): string { return s.toLowerCase().trim(); }

/** Light synonym map so "ML" matches "machine learning" without inventing skills. */
const SYN: Record<string, string> = {
  ml: "machine learning", ai: "artificial intelligence", js: "javascript", ts: "typescript",
  nodejs: "node", "node.js": "node", reactjs: "react", "react.js": "react", postgres: "postgresql",
  k8s: "kubernetes", nlp: "natural language processing", llm: "large language models", llms: "large language models",
};
export function canon(s: string): string { const n = norm(s); return SYN[n] ?? n; }

export function dedupe(xs: string[]): string[] {
  const seen = new Set<string>(); const out: string[] = [];
  for (const x of xs.map((v) => v.trim()).filter(Boolean)) { const k = x.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(x); } }
  return out;
}
