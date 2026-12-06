"use client";
import Link from "next/link";
import { Guard } from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { FounderCard } from "@/components/FounderCard";
import { Empty, PageHead } from "@/components/ui";

function Saved() {
  const { data, directory, matches } = useApp();
  const items = data.saved.map((id) => directory.founders.find((f) => f.id === id)).filter((f) => !!f);
  return (<><PageHead title="Saved founders" sub="People you plan to contact." action={items.length > 0 ? <Link href="/review" className="btn-primary">Generate and review drafts</Link> : undefined} />
    {items.length === 0 ? <Empty title="No saved founders" hint="Save founders from Discover or a startup page." action={<Link href="/discover" className="btn-primary">Go to Discover</Link>} />
      : <div className="grid gap-3 md:grid-cols-2">{items.map((f) => <FounderCard key={f!.id} f={f!} s={directory.startups.find((s) => s.id === f!.startup_id)!} m={matches.find((m) => m.founder_id === f!.id)} />)}</div>}</>);
}
export default function Page() { return <Guard><Saved /></Guard>; }
