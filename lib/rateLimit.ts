/** Fixed-window in-memory limiter. Per server instance: adequate for demo; use Upstash/Redis or Supabase for multi-instance. */
const buckets = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): { ok: boolean; retryAfter: number } {
  const b = buckets.get(key);
  if (!b || now >= b.reset) { buckets.set(key, { n: 1, reset: now + windowMs }); return { ok: true, retryAfter: 0 }; }
  if (b.n >= limit) return { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) };
  b.n++; return { ok: true, retryAfter: 0 };
}
export function clientIp(h: Headers): string { return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown"; }
