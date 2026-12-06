/**
 * Assignment demo-mode policy. Enforced server-side in /api/test-send.
 * The ONLY permitted recipient of any send is the authenticated user's own verified address.
 */
export interface SendCheck { allowed: boolean; reason?: string; }

export function checkTestSend(args: {
  requestedTo?: string | null; userEmail: string | null; userEmailVerified: boolean;
  recipientCount?: number; founderEmails: string[];
}): SendCheck {
  const { requestedTo, userEmail, userEmailVerified, founderEmails } = args;
  if (!userEmail) return { allowed: false, reason: "No authenticated email on the account." };
  if (!userEmailVerified) return { allowed: false, reason: "Verify your email address before test-sending." };
  if ((args.recipientCount ?? 1) !== 1) return { allowed: false, reason: "Bulk sending is disabled in assignment demo mode." };
  const me = userEmail.trim().toLowerCase();
  if (requestedTo && requestedTo.trim().toLowerCase() !== me) return { allowed: false, reason: "Demo mode: test emails can only be sent to your own verified address." };
  if (founderEmails.some((e) => e.trim().toLowerCase() === me)) return { allowed: false, reason: "Your address matches a founder record; refusing to send." };
  return { allowed: true };
}
