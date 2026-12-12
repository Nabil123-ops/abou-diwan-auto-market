import { Link } from "@tanstack/react-router";
import { formatPrice, type Product } from "@/lib/site";

export function ProductCard({ p }: { p: Product }) {
  const img = p.images[0];
  return (
    <Link to="/inventory/$slug" params={{ slug: p.slug }} className="group block overflow-hidden border border-border bg-card transition-shadow hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {img && <img src={img} alt={p.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
        <span className="absolute left-3 top-3 bg-ink px-2 py-1 font-display text-[10px] tracking-[0.2em] text-ink-foreground">{p.condition}</span>
        {p.status !== "available" && (
          <span className="absolute right-3 top-3 bg-accent px-2 py-1 font-display text-[10px] tracking-[0.2em] text-accent-foreground">{p.status}</span>
        )}
      </div>
      <div className="p-5">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{p.brand} · {p.year}</p>
        <h3 className="mt-1 truncate font-display text-xl">{p.title}</h3>
        <div className="mt-3 flex items-end justify-between gap-2">
          <span className="font-display text-2xl">{formatPrice(p)}</span>
          <span className="text-xs text-muted-foreground">{p.engine_cc ? `${p.engine_cc} cc` : ""}{p.mileage_km != null ? ` · ${p.mileage_km.toLocaleString()} km` : ""}</span>
        </div>
      </div>
    </Link>
  );
}
