import { resolveMx } from "node:dns/promises";
import { json } from "@/lib/serverAuth";
import { classifyEmail, checkSyntax, isDisposable } from "@/lib/emailVerify";
import { rateLimit, clientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const rl = rateLimit(`mx:${clientIp(req.headers)}`, 30, 60_000);
  if (!rl.ok) return json({ error: "Too many requests." }, 429);
  const { email, sourceUrl } = (await req.json().catch(() => ({}))) as { email?: string; sourceUrl?: string };
  if (!email || !checkSyntax(email)) return json({ status: "invalid", mx: null, note: "Malformed address." });
  let mx: boolean | null = null;
  try { mx = (await resolveMx(email.split("@")[1])).length > 0; } catch (e) { mx = (e as NodeJS.ErrnoException).code === "ENOTFOUND" || (e as NodeJS.ErrnoException).code === "ENODATA" ? false : null; }
  return json({ status: classifyEmail({ email, sourceUrl, mx }), mx, disposable: isDisposable(email),
    note: "Syntax and MX checks only show the address is well-formed and the domain accepts mail. They do not prove this mailbox exists." });
}
