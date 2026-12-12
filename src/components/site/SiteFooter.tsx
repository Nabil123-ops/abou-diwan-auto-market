import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

export function SiteFooter() {
  const { data: s = {} } = useQuery(settingsQuery());
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-4">
            <Logo className="h-16 w-16" />
            <div>
              <p className="font-display text-xl tracking-widest">Ets. Joseph Abou Diwan</p>
              <p className="text-xs uppercase tracking-[0.35em] text-ink-muted">Sales · Trade-ins · Repairs</p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-sm text-ink-muted">New and used motorcycles, ATVs, accessories and expert servicing in {s["address"] || "Lebanon"}.</p>
          <SocialLinks settings={s} className="mt-6" />
        </div>
        <div>
          <p className="font-display text-sm tracking-[0.3em] text-ink-muted">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/inventory" className="hover:underline">Motorcycles</Link></li>
            <li><Link to="/sell" className="hover:underline">Sell your motorcycle</Link></li>
            <li><Link to="/repairs" className="hover:underline">Repairs</Link></li>
            <li><Link to="/about" className="hover:underline">About us</Link></li>
            <li><Link to="/contact" className="hover:underline">Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display text-sm tracking-[0.3em] text-ink-muted">Visit</p>
          <p className="mt-4 whitespace-pre-line text-sm">{s["hours"]}</p>
          {s["phone"] && <a href={`tel:${s["phone"]}`} className="mt-3 block text-sm hover:underline">{s["phone"]}</a>}
          {whatsappLink(s["whatsapp"], "Hello") && <a href={whatsappLink(s["whatsapp"], "Hello")!} target="_blank" rel="noreferrer" className="mt-1 block text-sm hover:underline">WhatsApp us</a>}
          {s["maps"] && <a href={s["maps"]} target="_blank" rel="noreferrer" className="mt-1 block text-sm hover:underline">Get directions</a>}
        </div>
      </div>
      <div className="border-t border-metal px-6 py-6 text-center text-xs text-ink-muted">
        © {new Date().getFullYear()} Ets. Joseph Abou Diwan · <Link to="/admin" className="hover:underline">Staff</Link>
      </div>
    </footer>
  );
}
