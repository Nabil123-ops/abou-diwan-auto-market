import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Menu, Search } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { settingsQuery, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";
import { Logo } from "./Logo";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/inventory", label: "Inventory" },
  { to: "/sell", label: "Sell your bike" },
  { to: "/repairs", label: "Repairs" },
  { to: "/about", label: "About us" },
  { to: "/contact", label: "Contact" },
] as const;

function SearchInventory() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className="grid size-11 place-items-center transition hover:text-[var(--champagne)]"
        aria-label="Search inventory"
      >
        <Search size={21} />
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="w-[92vw] rounded-xl p-6 sm:p-8">
        <DialogTitle className="race-title text-3xl">Search inventory</DialogTitle>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            void navigate({ to: "/inventory", search: { q: term.trim() || undefined } });
          }}
        >
          <input
            className="h-13 min-w-0 flex-1 rounded-md border px-4"
            type="search"
            aria-label="Search by make, model or year"
            placeholder="Make, model or year"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          <button
            type="submit"
            aria-label="Show results"
            className="grid size-13 place-items-center rounded-md bg-primary text-white hover:bg-accent"
          >
            <ArrowRight />
          </button>
        </form>
        <Link
          to="/inventory"
          onClick={() => setOpen(false)}
          className="text-sm underline underline-offset-4"
        >
          Browse all inventory
        </Link>
      </DialogContent>
    </Dialog>
  );
}

export function SiteHeader() {
  const { data: s = {} } = useQuery(settingsQuery());
  const chat = whatsappLink(s["whatsapp"], "Hello Ets. Joseph Abou Diwan, I have a question.");
  return (
    <header className="sticky top-0 z-40 border-b border-white/12 bg-ink/98 text-white backdrop-blur-xl">
      <div className="page-width flex h-17 items-center justify-between gap-3 lg:h-20">
        <Link
          to="/"
          className="flex items-center gap-2.5 sm:gap-3"
          aria-label="Ets. Joseph Abou Diwan home"
        >
          <Logo className="size-10 shrink-0 lg:size-13" />
          <span className="whitespace-nowrap">
            <span className="block text-[9px] font-bold tracking-[.27em] text-ink-muted uppercase lg:text-[10px]">
              Ets. Joseph
            </span>
            <span className="race-title block text-[23px] leading-none lg:text-[28px]">
              Abou Diwan
            </span>
          </span>
        </Link>
        <nav
          className="hidden h-full items-stretch gap-[clamp(1rem,2.3vw,3rem)] lg:flex"
          aria-label="Main"
        >
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/", includeSearch: false }}
              className="nav-link"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-0 sm:gap-3">
          <SearchInventory />
          {chat && (
            <a
              href={chat}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat on WhatsApp"
              className="flex size-10 items-center justify-center gap-2 rounded-full border border-white/40 text-[13px] font-semibold text-white transition hover:bg-[var(--champagne)] hover:text-ink sm:h-11 sm:w-auto sm:px-5"
            >
              <WhatsAppIcon className="size-5" />
              <span className="hidden sm:block">WhatsApp</span>
            </a>
          )}
          <Sheet>
            <SheetTrigger aria-label="Menu" className="grid size-10 place-items-center lg:hidden">
              <Menu />
            </SheetTrigger>
            <SheetContent
              aria-describedby={undefined}
              className="overflow-y-auto border-metal bg-ink text-white"
            >
              <SheetTitle className="race-title text-2xl text-white">Abou Diwan</SheetTitle>
              <nav className="mt-10 divide-y divide-metal" aria-label="Mobile">
                {NAV.map((n) => (
                  <SheetClose key={n.to} asChild>
                    <Link
                      to={n.to}
                      className="flex items-center justify-between py-5 text-lg font-semibold"
                    >
                      {n.label}
                      <ArrowRight className="size-5 text-accent" />
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
