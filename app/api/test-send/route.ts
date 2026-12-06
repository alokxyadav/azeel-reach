import { json, getServerUser } from "@/lib/serverAuth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { checkTestSend } from "@/lib/demoGuard";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { loadDirectory } from "@/lib/loadDirectory";

/**
 * ASSIGNMENT DEMO MODE. The recipient is NEVER taken from the request: it is always the signed-in user's own
 * verified address. A client-supplied `to` is only compared against it and rejected on mismatch.
 */
export async function POST(req: Request) {
  const user = await getServerUser();
  const demo = !isSupabaseConfigured();
  if (!demo && !user) return json({ error: "Sign in required." }, 401);
  let b: { subject?: string; body?: string; to?: string | string[]; demoEmail?: string };
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
  const rl = rateLimit(`send:${user?.id ?? clientIp(req.headers)}`, 5, 60_000);
  if (!rl.ok) return json({ error: "Rate limit: max 5 test sends per minute." }, 429, { "retry-after": String(rl.retryAfter) });
  if (!b.subject || !b.body || b.body.length > 5000) return json({ error: "Subject and body (max 5000 chars) are required." }, 400);

  const recipients = Array.isArray(b.to) ? b.to : b.to ? [b.to] : [];
  const dir = await loadDirectory();
  const verdict = checkTestSend({
    requestedTo: recipients[0] ?? null, recipientCount: Math.max(recipients.length, 1),
    userEmail: user?.email ?? (demo ? b.demoEmail ?? null : null), userEmailVerified: user ? user.verified : demo,
    founderEmails: dir.founders.map((f) => f.email).filter((e): e is string => !!e),
  });
  if (!verdict.allowed) return json({ error: verdict.reason, blocked: true }, 403);
  const to = (user?.email ?? b.demoEmail)!;

  const key = process.env.RESEND_API_KEY;
  if (demo || !key) return json({ status: "simulated", to, note: demo ? "Local demo mode (no authenticated account): nothing is ever sent; this is a simulated test-send." : "No email provider configured (RESEND_API_KEY). Nothing was sent; this is a simulated test-send." });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.RESEND_FROM ?? "Azeel Reach <onboarding@resend.dev>", to: [to], subject: `[TEST] ${b.subject}`, text: `${b.body}\n\n—\nThis is a test copy sent by Azeel Reach to you only.` }),
  });
  if (!r.ok) return json({ error: "Provider rejected the request.", detail: (await r.text()).slice(0, 200) }, 502);
  const out = (await r.json()) as { id?: string };
  // "accepted" means the provider queued it. We do not claim delivery or opens.
  return json({ status: "accepted_by_provider", to, provider_id: out.id ?? null, note: "Accepted by the email provider. Delivery is not confirmed." });
}
