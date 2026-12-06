import Link from "next/link";
import { Logo } from "./Logo";

const COLS: [string, [string, string][]][] = [
  ["Product", [["Discover", "/discover"], ["Startups", "/startups"], ["Outreach", "/outreach"]]],
  ["Company", [["About", "/docs#about"], ["Documentation", "/docs"], ["Contact", "mailto:hello@azeel.tech"]]],
  ["Legal", [["Privacy", "/privacy"], ["Terms", "/terms"]]],
];
export function Footer() {
  return (
    <footer className="border-t border-line dark:border-white/10">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4 sm:px-6">
        <div><Logo size={24} /><p className="mt-3 text-sm muted">Find the right startups. Reach the right people.</p></div>
        {COLS.map(([t, ls]) => (
          <div key={t}><p className="mb-2 text-xs font-semibold uppercase tracking-wide muted">{t}</p>
            <ul className="space-y-1.5 text-sm">{ls.map(([l, h]) => <li key={l}><Link href={h} className="hover:text-brand">{l}</Link></li>)}</ul></div>
        ))}
      </div>
      <p className="border-t border-line py-4 text-center text-xs muted dark:border-white/10">© 2026 Azeel Technologies. Azeel Reach is an assignment build; emails are test-send only.</p>
    </footer>
  );
}
