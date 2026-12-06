import { supabaseServer } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export interface ServerUser { id: string; email: string; verified: boolean; }
export async function getServerUser(): Promise<ServerUser | null> {
  if (!isSupabaseConfigured()) return null;
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser(); // validates the JWT with Supabase, not just the cookie
  const u = data.user; if (!u) return null;
  return { id: u.id, email: u.email ?? "", verified: Boolean(u.email_confirmed_at) };
}
export const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
