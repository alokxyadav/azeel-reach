import { json } from "@/lib/serverAuth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";
import { checkSyntax, isDisposable } from "@/lib/emailVerify";
import { rateLimit, clientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) return json({ error: "Supabase is not configured; use demo mode." }, 503);
  const rl = rateLimit(`reg:${clientIp(req.headers)}`, 5, 10 * 60_000);
  if (!rl.ok) return json({ error: "Too many sign-up attempts. Try again later." }, 429, { "retry-after": String(rl.retryAfter) });
  const b = (await req.json().catch(() => ({}))) as { name?: string; email?: string; password?: string; accepted?: boolean };
  const name = (b.name ?? "").trim(); const email = (b.email ?? "").trim().toLowerCase(); const pw = b.password ?? "";
  if (name.length < 2 || name.length > 120) return json({ error: "Enter your full name." }, 400);
  if (!checkSyntax(email)) return json({ error: "Enter a valid email address." }, 400);
  if (isDisposable(email)) return json({ error: "Disposable email addresses are not allowed." }, 400);
  if (pw.length < 8 || pw.length > 128) return json({ error: "Password must be 8 to 128 characters." }, 400);
  if (b.accepted !== true) return json({ error: "You must accept the Terms and Privacy Policy." }, 400);
  const sb = await supabaseServer();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const { error } = await sb.auth.signUp({ email, password: pw, options: { data: { full_name: name, accepted_terms_at: new Date().toISOString() }, emailRedirectTo: `${site}/auth/callback` } });
  // Same response whether or not the address already exists: avoids account enumeration.
  if (error && !/already|registered/i.test(error.message)) return json({ error: error.message }, 400);
  return json({ ok: true, message: "Check your inbox to verify your email, then sign in." });
}
