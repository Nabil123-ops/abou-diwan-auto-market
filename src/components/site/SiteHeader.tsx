import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { to: "/inventory", label: "Motorcycles" },
  { to: "/sell", label: "Sell Your Bike" },
  { to: "/repairs", label: "Repairs" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-metal bg-ink/95 text-ink-foreground backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <Logo className="h-11 w-11 shrink-0 sm:h-14 sm:w-14" />
          <span className="hidden min-w-0 leading-tight sm:block">
            <span className="block truncate font-display text-lg tracking-widest">Ets. Joseph Abou Diwan</span>
            <span className="block text-[10px] uppercase tracking-[0.35em] text-ink-muted">Since 2006</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="font-display text-sm tracking-widest text-ink-muted transition-colors hover:text-ink-foreground" activeProps={{ className: "!text-ink-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <button className="p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-metal lg:hidden">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block px-6 py-4 font-display tracking-widest">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
