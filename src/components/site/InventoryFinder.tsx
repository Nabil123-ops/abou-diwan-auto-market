import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { Category, Product } from "@/lib/site";

export function InventoryFinder({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [condition, setCondition] = useState("");
  const available = categories.filter((c) => products.some((p) => p.category_id === c.id));
  const group = available.find((c) => c.slug === category);
  const matches = products.filter((p) => !group || p.category_id === group.id);
  const brands = [...new Set(matches.flatMap((p) => (p.brand ? [p.brand] : [])))].sort();
  const models = matches.filter((p) => !brand || p.brand === brand);
  const conditions = [...new Set(models.map((p) => p.condition).filter(Boolean))].sort();
  const count = models.filter((p) => !condition || p.condition === condition).length;
  if (!products.length) return null;
  return (
    <section aria-label="Find a motorcycle" className="finder">
      <form
        className="page-width"
        role="search"
        action="/inventory"
        onSubmit={(e) => {
          e.preventDefault();
          void navigate({
            to: "/inventory",
            search: {
              category: category || undefined,
              brand: brand || undefined,
              condition: condition || undefined,
            },
          });
        }}
      >
        <label>
          Category
          <select
            name="category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setBrand("");
              setCondition("");
            }}
          >
            <option value="">All categories</option>
            {available.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <label>
          Make
          <select
            name="brand"
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value);
              setCondition("");
            }}
          >
            <option value="">All makes</option>
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <label>
          Condition
          <select name="condition" value={condition} onChange={(e) => setCondition(e.target.value)}>
            <option value="">Any condition</option>
            {conditions.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <button type="submit" className="action bg-ink text-white hover:bg-metal">
          <Search />
          <span aria-live="polite">
            View {count} {count === 1 ? "listing" : "listings"}
          </span>
        </button>
      </form>
    </section>
  );
}
