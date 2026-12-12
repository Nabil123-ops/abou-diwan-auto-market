import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useMemo } from "react";
import { Search } from "lucide-react";
import { categoriesQuery, productsQuery } from "@/lib/site";
import { ProductCard } from "@/components/site/ProductCard";
import { Input } from "@/components/ui/input";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  condition: z.string().optional(),
  sort: z.string().optional(),
});

export const Route = createFileRoute("/inventory/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Motorcycles for sale — Ets. Joseph Abou Diwan" },
      { name: "description", content: "Browse our full inventory of new and used motorcycles, scooters and ATVs with prices." },
      { property: "og:title", content: "Motorcycles for sale — Ets. Joseph Abou Diwan" },
      { property: "og:description", content: "New and used motorcycles, scooters and ATVs with prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(productsQuery()), queryClient.ensureQueryData(categoriesQuery())]),
  component: Inventory,
});

function Inventory() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const set = (patch: Partial<z.infer<typeof searchSchema>>) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });

  const brands = useMemo(() => [...new Set(products.map((p) => p.brand).filter(Boolean) as string[])].sort(), [products]);
  const cat = categories.find((c) => c.slug === search.category);

  const list = useMemo(() => {
    const q = (search.q ?? "").toLowerCase();
    let l = products.filter(
      (p) =>
        (!cat || p.category_id === cat.id) &&
        (!search.brand || p.brand === search.brand) &&
        (!search.condition || p.condition === search.condition) &&
        (!q || `${p.title} ${p.brand} ${p.model ?? ""} ${p.year ?? ""}`.toLowerCase().includes(q)),
    );
    const price = (x: (typeof l)[number]) => (x.price == null ? Number.POSITIVE_INFINITY : Number(x.price));
    if (search.sort === "price_asc") l = [...l].sort((a, b) => price(a) - price(b));
    if (search.sort === "price_desc") l = [...l].sort((a, b) => (Number(b.price ?? 0)) - (Number(a.price ?? 0)));
    if (search.sort === "year_desc") l = [...l].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    return l;
  }, [products, cat, search]);

  const sel = "h-12 border border-input bg-background px-3 text-sm";
  return (
    <div>
      <section className="bg-ink py-16 text-ink-foreground">
        <div className="mx-auto max-w-7xl px-6">
          <p className="font-display text-sm tracking-[0.4em] text-ink-muted">Showroom</p>
          <h1 className="mt-2 font-display text-5xl sm:text-7xl">{cat?.name ?? "All motorcycles"}</h1>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link to="/inventory" search={{ ...search, category: undefined }} className={`border px-4 py-2 font-display text-xs tracking-widest ${!cat ? "border-ink-foreground bg-ink-foreground text-ink" : "border-metal"}`}>All</Link>
            {categories.map((c) => (
              <Link key={c.id} to="/inventory" search={{ ...search, category: c.slug }} className={`border px-4 py-2 font-display text-xs tracking-widest ${cat?.id === c.id ? "border-ink-foreground bg-ink-foreground text-ink" : "border-metal"}`}>{c.name}</Link>
            ))}
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Search" placeholder="Search make, model, year…" defaultValue={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} className="h-12 pl-9" />
          </div>
          <select aria-label="Brand" className={sel} value={search.brand ?? ""} onChange={(e) => set({ brand: e.target.value || undefined })}>
            <option value="">All brands</option>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select aria-label="Condition" className={sel} value={search.condition ?? ""} onChange={(e) => set({ condition: e.target.value || undefined })}>
            <option value="">Any condition</option><option>New</option><option>Like New</option><option>Used</option>
          </select>
          <select aria-label="Sort" className={sel} value={search.sort ?? ""} onChange={(e) => set({ sort: e.target.value || undefined })}>
            <option value="">Recommended</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="year_desc">Newest year</option>
          </select>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{list.length} results</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        {list.length === 0 && <p className="py-20 text-center text-muted-foreground">Nothing matches yet — try another filter or message us on WhatsApp.</p>}
      </div>
    </div>
  );
}
