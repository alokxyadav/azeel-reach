export const metadata = { title: "Privacy Policy" };
export default function Privacy() {
  return (<article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed">
    <h1 className="text-2xl font-semibold">Privacy Policy</h1><p className="muted">Version 2026-12. Template for an assignment build: have a lawyer review before commercial use.</p>
    <h2 className="font-medium">What we store</h2><p>Account details (name, email), your profile and preferences, uploaded CVs (private storage, only you can read them), drafts, outreach notes and your consent records.</p>
    <h2 className="font-medium">How we use it</h2><p>To match you with startups and draft emails. If an AI model is used it runs on an open-source model configured by the operator; drafts are generated from your profile text. We do not sell data or use it for advertising.</p>
    <h2 className="font-medium">Directory data</h2><p>Startup and founder records come from public sources and carry their source URL. To request correction or removal of a record, write to hello@azeel.tech.</p>
    <h2 className="font-medium">Security</h2><p>Passwords are hashed by Supabase Auth and never stored by us. Every user-owned table is protected by Row Level Security.</p>
    <h2 className="font-medium">Your rights</h2><p>Edit your data any time, and delete your account from Profile to remove everything we hold about you.</p></article>);
}
