import { json, getServerUser } from "@/lib/serverAuth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { parseResumeText } from "@/lib/resume";

export const runtime = "nodejs";
const MAX = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await getServerUser();
  if (isSupabaseConfigured() && !user) return json({ error: "Sign in required." }, 401);
  const rl = rateLimit(`cv:${user?.id ?? clientIp(req.headers)}`, 10, 60_000);
  if (!rl.ok) return json({ error: "Too many uploads." }, 429);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return json({ error: "Attach a PDF as 'file'." }, 400);
  if (file.size > MAX) return json({ error: "PDF must be 5 MB or smaller." }, 413);
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.subarray(0, 5).toString() !== "%PDF-") return json({ error: "That does not look like a PDF." }, 415);

  let text = "";
  try {
    const pdf = (await import("pdf-parse/lib/pdf-parse.js")).default; // direct path avoids the package's debug-file read
    text = (await pdf(buf)).text;
  } catch { return json({ error: "Could not read this PDF (it may be scanned or encrypted). You can fill the fields manually." }, 422); }
  if (text.trim().length < 40) return json({ error: "No selectable text found (scanned PDF?). Fill the fields manually.", parsed: null }, 422);

  const parsed = parseResumeText(text);
  if (user) {
    try {
      const sb = await supabaseServer(); const path = `${user.id}/${Date.now()}.pdf`;
      const up = await sb.storage.from("resumes").upload(path, buf, { contentType: "application/pdf" });
      if (!up.error) await sb.from("resumes").insert({ user_id: user.id, storage_path: path, file_name: file.name.slice(0, 200), parsed });
    } catch { /* storage is best-effort; parsing result is still returned */ }
  }
  return json({ parsed, chars: text.length, note: "Extracted automatically. Review and correct every field." });
}
