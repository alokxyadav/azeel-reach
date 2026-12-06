import { json, getServerUser } from "@/lib/serverAuth";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function POST() {
  const user = await getServerUser();
  if (!user) return json({ error: "Sign in required." }, 401);
  try {
    const admin = supabaseAdmin();
    const files = await admin.storage.from("resumes").list(user.id);
    if (files.data?.length) await admin.storage.from("resumes").remove(files.data.map((f) => `${user.id}/${f.name}`));
    const { error } = await admin.auth.admin.deleteUser(user.id); // FK cascades remove all rows owned by the user
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true });
  } catch (e) { return json({ error: (e as Error).message }, 500); }
}
