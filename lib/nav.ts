/** Only same-site relative paths are allowed as post-login destinations (prevents open redirects). */
export function safeNext(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw) return fallback;
  let v = raw;
  try { v = decodeURIComponent(raw); } catch { return fallback; }
  if (!v.startsWith("/") || v.startsWith("//") || v.includes("\\") || /[\r\n]/.test(v) || /^\/(login|register)/.test(v)) return fallback;
  return v;
}

const OAUTH_ERRORS: Record<string, string> = {
  access_denied: "Google sign-in was cancelled.",
  callback: "We could not complete sign-in. Please try again.",
  server_error: "Google sign-in is temporarily unavailable. Try again, or use email.",
  provider_disabled: "Google sign-in is not enabled for this project yet.",
};
export function oauthMessage(code: string | null | undefined): string {
  if (!code) return "";
  return OAUTH_ERRORS[code] ?? "Sign-in failed. Please try again or use email.";
}

/** Accept only https avatar URLs (Google profile photos) for display. */
export function safeAvatar(u: unknown): string | undefined {
  return typeof u === "string" && /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//i.test(u) ? u : undefined;
}
