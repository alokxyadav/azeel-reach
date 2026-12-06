import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/nav";

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const next = safeNext(searchParams.get("next"));
  const providerError = searchParams.get("error"); // e.g. access_denied when the user cancels on Google
  if (providerError) return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(providerError === "access_denied" ? "access_denied" : "callback")}`);
  const code = searchParams.get("code");
  if (code) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=callback`);
}
