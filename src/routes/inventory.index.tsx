import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useMemo, useState, useEffect } from "react";
import { PageHero } from "@/components/site/PageHero";
import { useSaved } from "@/hooks/use-saved";
import { Search, ArrowUpRight, Heart } from "lucide-react";
import { categoriesQuery, productsQuery, settingsQuery, whatsappLink } from "@/lib/site";
import { ProductCard } from "@/components/site/ProductCard";
import { Input } from "@/components/ui/input";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  condition: z.string().optional(),
  sort: z.string().optional(),
  saved: z.boolean().optional().catch(undefined),
});

export const Route = createFileRoute("/inventory/")({
  validateSearch: searchSchema,
  head: () => pageHead("/inventory"),
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([
      queryClient.ensureQueryData(productsQuery()),
      queryClient.ensureQueryData(categoriesQuery()),
    ]);
  },
  component: Inventory,
});

function Inventory() {
  const search = Route.useSearch();
  const { ids } = useSaved();
  const navigate = Route.useNavigate();
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const { data: settings } = useQuery(settingsQuery());
  const [term, setTerm] = useState(search.q ?? "");
  useEffect(() => {
    setTerm(search.q ?? "");
  }, [search.q]);
  const set = (patch: Partial<z.infer<typeof searchSchema>>) =>
    navigate({
      to: ".",
      search: (prev) => ({ ...prev, ...patch }),
      replace: true,
      resetScroll: false,
    });

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean) as string[])].sort(),
    [products],
  );
  const cat = categories.find((c) => c.slug === search.category);

  const list = useMemo(() => {
    const q = (search.q ?? "").trim().toLowerCase();
    let l = products.filter(
      (p) =>
        (!search.saved || ids.includes(p.id)) &&
        (!cat || p.category_id === cat.id) &&
        (!search.brand || p.brand === search.brand) &&
        (!search.condition || p.condition === search.condition) &&
        (!q || `${p.title} ${p.brand} ${p.model ?? ""} ${p.year ?? ""}`.toLowerCase().includes(q)),
    );
    const price = (x: (typeof l)[number]) =>
      x.price == null ? Number.POSITIVE_INFINITY : Number(x.price);
    if (search.sort === "price_asc") l = [...l].sort((a, b) => price(a) - price(b));
    if (search.sort === "price_desc")
      l = [...l].sort((a, b) => Number(b.price ?? 0) - Number(a.price ?? 0));
    if (search.sort === "year_desc") l = [...l].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    return l;
  }, [products, cat, search, ids]);

  const wa = whatsappLink(
    settings?.["whatsapp"],
    `Hello, could you tell me about availability for ${[search.brand, search.q, cat?.name].filter(Boolean).join(" ") || "motorcycles"}?`,
  );
  const sel = "h-12 min-w-0 rounded-lg border border-input bg-card px-3 text-sm";
  const filtered = Object.values(search).some(Boolean);
  return (
    <div>
      <PageHero
        eyebrow="Showroom · Mansourieh"
        title={search.saved ? "Saved bikes" : (cat?.name ?? "All inventory")}
        text={cat?.description || "Explore new and used motorcycles, scooters and ATVs in Lebanon."}
      >
        <nav aria-label="Categories" className="mt-8 flex flex-wrap gap-2">
          {[{ id: "all", slug: undefined, name: "All" }, ...categories].map((c) => {
            const active = cat ? cat.id === c.id : c.id === "all";
            return (
              <Link
                key={c.id}
                to="/inventory"
                search={{ ...search, category: c.slug }}
                aria-current={active ? "page" : undefined}
                className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${active ? "border-white bg-white text-ink" : "border-white/40 bg-ink/60 hover:border-white"}`}
              >
                {c.name}
              </Link>
            );
          })}
        </nav>
      </PageHero>
      <div className="page-width py-9 lg:pb-20">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search"
              type="search"
              placeholder="Search make, model, year…"
              value={term}
              onChange={(e) => {
                setTerm(e.target.value);
                set({ q: e.target.value || undefined });
              }}
              className="h-12 rounded-lg bg-card pl-9"
            />
          </div>
          <select
            aria-label="Brand"
            className={sel}
            value={search.brand ?? ""}
            onChange={(e) => set({ brand: e.target.value || undefined })}
          >
            <option value="">All brands</option>
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <select
            aria-label="Condition"
            className={sel}
            value={search.condition ?? ""}
            onChange={(e) => set({ condition: e.target.value || undefined })}
          >
            <option value="">Any condition</option>
            <option>New</option>
            <option>Like New</option>
            <option>Used</option>
          </select>
          <select
            aria-label="Sort"
            className={sel}
            value={search.sort ?? ""}
            onChange={(e) => set({ sort: e.target.value || undefined })}
          >
            <option value="">Recommended</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="year_desc">Newest year</option>
          </select>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <button
            onClick={() => set({ saved: search.saved ? undefined : true })}
            aria-pressed={!!search.saved}
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 font-semibold transition hover:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            <Heart className="size-4 text-accent" fill={search.saved ? "currentColor" : "none"} />
            Saved ({products.filter((p) => ids.includes(p.id)).length})
          </button>
          <p role="status" className="text-muted-foreground">
            {list.length} {list.length === 1 ? "result" : "results"}
          </p>
          {filtered && (
            <Link
              to="/inventory"
              search={{}}
              className="ml-auto font-semibold underline underline-offset-4"
            >
              Clear filters
            </Link>
          )}
        </div>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
        {list.length === 0 && search.saved ? (
          <div className="rounded-xl bg-secondary px-4 py-16 text-center">
            <h2 className="race-title text-3xl">No saved bikes here</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Use the heart on a listing to save it on this device.
            </p>
            <Link to="/inventory" search={{}} className="action action-red mt-6">
              Browse all listings
            </Link>
          </div>
        ) : (
          list.length === 0 && (
            <div className="rounded-xl bg-secondary px-6 py-16 text-center">
              <h2 className="race-title text-3xl">No listings found</h2>
              <p className="mt-3 text-muted-foreground">
                Ask our team about {cat?.name.toLowerCase() || "current availability"} or try
                another filter.
              </p>
              {wa ? (
                <a className="action action-red mt-6" href={wa} target="_blank" rel="noreferrer">
                  Ask on WhatsApp <ArrowUpRight />
                </a>
              ) : (
                <Link to="/contact" className="action action-red mt-6">
                  Contact us <ArrowUpRight />
                </Link>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
