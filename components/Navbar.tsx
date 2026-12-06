"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu, Search, User, X } from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { useApp } from "./AppProvider";
import clsx from "clsx";

const LINKS = [["Dashboard", "/dashboard"], ["Discover", "/discover"], ["Startups", "/startups"], ["Saved", "/saved"], ["Review", "/review"], ["Outreach", "/outreach"], ["Profile", "/profile"]];

export function Navbar() {
  const path = usePathname(); const router = useRouter(); const { user, signOut } = useApp();
  const [open, setOpen] = useState(false); const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false); const [palette, setPalette] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && user) { e.preventDefault(); setPalette((v) => !v); } };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, [user]);
  return (
    <header className={clsx("sticky top-0 z-40 border-b border-line bg-white/80 backdrop-blur transition-shadow duration-300 dark:border-white/10 dark:bg-night/80", scrolled && "shadow-md shadow-black/5")}>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href={user ? "/dashboard" : "/"} aria-label="Azeel Reach home"><Logo /></Link>
        {user && (
          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {LINKS.map(([l, h]) => (
              <Link key={h} href={h} className={clsx("rounded-lg px-3 py-1.5 text-sm transition hover:bg-brand-light dark:hover:bg-white/5", path.startsWith(h) && "bg-brand-light font-medium text-brand-dark dark:bg-brand/15 dark:text-brand")}>{l}</Link>
            ))}
          </nav>
        )}
        <div className="ml-auto flex items-center gap-2">
          {user && <button onClick={() => setPalette(true)} className="btn-ghost !px-2.5" aria-label="Search (Ctrl K)"><Search size={16} /><kbd className="hidden rounded border border-line px-1 text-[10px] muted sm:inline dark:border-white/10">Ctrl K</kbd></button>}
          <ThemeToggle />
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="btn-ghost !p-2" aria-label="Account menu" aria-expanded={menu}>{user.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="h-4 w-4 rounded-full" /> : <User size={16} />}</button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-56 p-2 text-sm shadow-lg" onMouseLeave={() => setMenu(false)}>
                  <p className="truncate px-2 py-1 text-xs muted">{user.email}{user.demo && " (demo)"}</p>
                  <Link href="/profile" className="block rounded-lg px-2 py-1.5 hover:bg-brand-light dark:hover:bg-white/5" onClick={() => setMenu(false)}>Profile and data</Link>
                  <button className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-brand-light dark:hover:bg-white/5"
                    onClick={async () => { await signOut(); router.push("/"); }}><LogOut size={14} /> Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <><Link href="/login" className="btn-ghost">Log in</Link><Link href="/register" className="btn-primary hidden sm:inline-flex">Get started</Link></>
          )}
          {user && <button className="btn-ghost !p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={16} /> : <Menu size={16} />}</button>}
        </div>
      </div>
      {user && open && (
        <nav className="grid grid-cols-2 gap-1 border-t border-line p-3 md:hidden dark:border-white/10">
          {LINKS.map(([l, h]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm hover:bg-brand-light dark:hover:bg-white/5">{l}</Link>)}
        </nav>
      )}
      {user && <CommandPalette open={palette} onClose={() => setPalette(false)} />}
    </header>
  );
}
