import type { EmailStatus } from "./types";

const SYNTAX = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export function checkSyntax(email: string): boolean {
  return email.length <= 254 && SYNTAX.test(email.trim());
}

export const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "10minutemail.com", "guerrillamail.com", "tempmail.com", "temp-mail.org", "yopmail.com",
  "trashmail.com", "throwawaymail.com", "getnada.com", "sharklasers.com", "dispostable.com", "maildrop.cc",
  "fakeinbox.com", "mintemail.com", "mohmal.com", "emailondeck.com", "moakt.com", "tmpmail.org",
]);

export function isDisposable(email: string): boolean {
  const d = email.split("@")[1]?.toLowerCase();
  return !!d && DISPOSABLE_DOMAINS.has(d);
}

/**
 * Pure ladder logic. Inputs are the evidence collected; output is the strongest status the evidence supports.
 * Syntax and MX checks NEVER prove a mailbox exists: they only rule out malformed addresses and mail-less domains.
 */
export function classifyEmail(input: { email: string | null; sourceUrl?: string | null; mx?: boolean | null; thirdParty?: "deliverable" | "undeliverable" | "risky" | null }): EmailStatus {
  const { email, sourceUrl, mx, thirdParty } = input;
  if (!email) return "unknown";
  if (!checkSyntax(email)) return "invalid";
  if (thirdParty === "undeliverable") return "invalid";
  if (thirdParty === "deliverable") return "third_party";
  if (mx === false) return "invalid";
  if (sourceUrl) return "publicly_listed"; // listed on a page we can cite; strongest non-mailbox evidence
  if (mx === true) return "mx_checked";
  return "syntax_valid";
}

export const STATUS_LABEL: Record<EmailStatus, string> = {
  publicly_listed: "Publicly listed", syntax_valid: "Syntax valid", mx_checked: "Domain MX checked",
  third_party: "Third-party verified", unverified: "Unverified", invalid: "Invalid", unknown: "Unknown",
};
