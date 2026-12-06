import Link from "next/link";
export const metadata = { title: "Documentation" };
export default function Docs() {
  return (<article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed">
    <h1 className="text-2xl font-semibold">Documentation</h1>
    <h2 id="about" className="font-medium">About</h2><p>Azeel Reach is built by Azeel Technologies to help students and job seekers find relevant Indian startups and contact the right people thoughtfully.</p>
    <h2 className="font-medium">How it works</h2>
    <ol className="list-decimal space-y-1 pl-5"><li>Add your background (or upload a CV and review the extracted fields).</li><li>Discover startups and founders ranked by an explainable relevance score.</li><li>Open a founder profile to see sources and why they were recommended.</li><li>Generate, edit and review a personalised email.</li><li>Test-send to yourself and track outreach manually.</li></ol>
    <h2 className="font-medium">Honest by design</h2><ul className="list-disc space-y-1 pl-5"><li>Every record has a source and a verification level.</li><li>Email checks (syntax, MX) never prove a mailbox exists.</li><li>Sending to real founders is blocked server-side.</li><li>Replies are logged manually; no fake open tracking.</li></ul>
    <p className="muted">Full methodology, setup and deployment guides are in the repository's <code>docs/</code> folder. <Link href="/register" className="text-brand-dark underline">Get started</Link></p></article>);
}
