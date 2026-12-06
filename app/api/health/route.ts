import { json } from "@/lib/serverAuth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/** Liveness + dependency status for uptime monitors. Never returns secrets or user data. */
export async function GET() {
  let ollama: "disabled" | "up" | "down" = "disabled";
  if (process.env.OLLAMA_URL) {
    try { const r = await fetch(`${process.env.OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(1500) }); ollama = r.ok ? "up" : "down"; } catch { ollama = "down"; }
  }
  return json({ ok: true, mode: isSupabaseConfigured() ? "production" : "demo", ollama, emailProvider: process.env.RESEND_API_KEY ? "configured" : "simulated", time: new Date().toISOString() });
}
