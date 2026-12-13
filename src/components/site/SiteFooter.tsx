import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

export function SiteFooter() {
  const { data: s = {} } = useQuery(settingsQuery());
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="page-width grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-4">
            <Logo className="h-16 w-16" />
            <div>
              <p className="race-title text-2xl">Ets. Joseph Abou Diwan</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Sales · Trade-ins · Repairs
              </p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-sm text-ink-muted">
            New and used motorcycles, ATVs, accessories and expert servicing in{" "}
            {s["address"] || "Lebanon"}.
          </p>
          <SocialLinks settings={s} className="mt-6" />
        </div>
        <div>
          <p className="font-display text-lg tracking-wider text-white">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/inventory" className="hover:text-[var(--accent-bright)]">
                Inventory
              </Link>
            </li>
            <li>
              <Link to="/sell" className="hover:text-[var(--accent-bright)]">
                Sell your motorcycle
              </Link>
            </li>
            <li>
              <Link to="/repairs" className="hover:text-[var(--accent-bright)]">
                Repairs
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-[var(--accent-bright)]">
                About us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[var(--accent-bright)]">
                Contact
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-display text-lg tracking-wider text-white">Visit</p>
          <p className="mt-4 whitespace-pre-line text-sm">{s["hours"]}</p>
          {s["phone"] && (
            <a
              href={`tel:${s["phone"]}`}
              className="mt-3 block text-sm hover:text-[var(--accent-bright)]"
            >
              {s["phone"]}
            </a>
          )}
          {whatsappLink(s["whatsapp"], "Hello") && (
            <a
              href={whatsappLink(s["whatsapp"], "Hello")!}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block text-sm hover:text-[var(--accent-bright)]"
            >
              WhatsApp us
            </a>
          )}
          {s["maps"] && (
            <a
              href={s["maps"]}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block text-sm hover:text-[var(--accent-bright)]"
            >
              Get directions
            </a>
          )}
        </div>
      </div>
      <div className="border-t border-metal px-6 py-6 text-center text-xs text-ink-muted">
        © {new Date().getFullYear()} Ets. Joseph Abou Diwan{" "}
        <Link className="ml-3 hover:text-white" to="/admin">
          Staff sign-in
        </Link>
      </div>
    </footer>
  );
}
