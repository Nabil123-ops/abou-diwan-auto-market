import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SaveBike } from "./SavedBikes";
import { ListingPhoto, PhotoUnavailable } from "./ListingPhoto";
import { useState } from "react";
import { formatPrice, listingPhotos, type Product } from "@/lib/site";

export function ProductCard({ p }: { p: Product }) {
  const [failed, setFailed] = useState<string[]>([]);
  const img = listingPhotos(p.images).find((url) => url && !failed.includes(url));
  const specs = [
    p.year,
    p.engine_cc && `${p.engine_cc} cc`,
    p.mileage_km != null && `${p.mileage_km.toLocaleString("en-US")} km`,
  ].filter(Boolean);
  return (
    <article className="relative min-w-0">
      <Link
        to="/inventory/$slug"
        params={{ slug: p.slug }}
        className="group flex h-full min-w-0 flex-col overflow-hidden rounded-md border border-black/10 bg-card transition duration-300 hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="relative grid aspect-[4/3] place-items-center overflow-hidden photo-stage">
          {img ? (
            <ListingPhoto
              src={img}
              mode="adaptive"
              alt={p.title}
              onFailure={() => setFailed((prev) => [...prev, img])}
              className="absolute size-full object-contain p-1 transition-transform duration-500 motion-safe:group-hover:scale-[1.015]"
            />
          ) : (
            <PhotoUnavailable />
          )}
          <div className="absolute top-4 left-4 flex flex-wrap gap-1 pr-16 text-xs font-semibold">
            {p.condition && (
              <span className="rounded-full bg-ink/90 px-3 py-1.5 text-white">{p.condition}</span>
            )}
            {p.status !== "available" && (
              <span className="rounded-full bg-accent px-3 py-1.5 text-white capitalize">
                {p.status}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p
            className="text-xs font-semibold tracking-widest text-muted-foreground uppercase"
            dir="auto"
          >
            {p.brand}
          </p>
          <h3
            className="mt-1 font-medium text-xl tracking-tight leading-tight wrap-anywhere lg:text-2xl"
            dir="auto"
          >
            {p.title}
          </h3>
          <p className="mt-2 mb-5 text-sm text-muted-foreground">{specs.join("  ·  ")}</p>
          <div className="mt-auto flex items-center justify-between gap-2 border-t pt-4">
            <span className="text-xl font-bold tracking-tight">{formatPrice(p)}</span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary transition-colors group-hover:bg-ink group-hover:text-white">
              <ArrowUpRight size={18} />
            </span>
          </div>
        </div>
      </Link>
      <div className="absolute right-3 top-3">
        <SaveBike id={p.id} title={p.title} />
      </div>
    </article>
  );
}
