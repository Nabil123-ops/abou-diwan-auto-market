import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { InventoryFinder } from "@/components/site/InventoryFinder";
import { ShowroomHero } from "@/components/site/ShowroomHero";
import { categoryCover, categoriesQuery, productsQuery, settingsQuery } from "@/lib/site";
import { previewImageUrl } from "@/lib/listing-images";
import { ProductCard } from "@/components/site/ProductCard";
import { SocialLinks } from "@/components/site/SocialLinks";
export const Route = createFileRoute("/")({
  head: ({ loaderData }) => pageHead("/", loaderData),
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([
      queryClient.ensureQueryData(productsQuery()),
      queryClient.ensureQueryData(categoriesQuery()),
      queryClient.ensureQueryData(settingsQuery()),
    ]);
    return queryClient.getQueryData(settingsQuery().queryKey) ?? {};
  },
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const { data: s } = useSuspenseQuery(settingsQuery());
  const available = products.filter((p) => p.status === "available");
  const featured = [
    ...available.filter((p) => p.featured),
    ...available.filter((p) => !p.featured),
  ].slice(0, 6);
  const countFor = (id: string) => products.filter((p) => p.category_id === id).length;
  return (
    <div className="showroom-page">
      <ShowroomHero title={s["hero_title"]} />
      <InventoryFinder products={products} categories={categories} />
      <section id="categories" className="page-width section-space">
        <div className="flex items-center justify-between gap-4 mb-7">
          <h2 className="display section-title">
            The <em>collection</em>
          </h2>
          <Link to="/inventory" className="text-link">
            All categories <ArrowRight />
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((c) => {
            const count = countFor(c.id);
            const img = categoryCover(c, products);
            return (
              <Link
                key={c.id}
                to="/inventory"
                search={{ category: c.slug }}
                className="category-tile group"
              >
                <img
                  src={previewImageUrl(img)}
                  srcSet={
                    previewImageUrl(img) !== img
                      ? `${previewImageUrl(img)} 1x, ${img} 2x`
                      : undefined
                  }
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
                <ArrowUpRight className="absolute top-4 right-4 size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                <div className="relative">
                  <h3 className="text-[clamp(1.1rem,1.45vw,1.6rem)] font-medium tracking-tight leading-tight">
                    {c.name}
                  </h3>
                  <span className="mt-1 block text-xs font-medium text-white/75">
                    {count
                      ? count + (count === 1 ? " listing" : " listings")
                      : "Ask about availability"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      {featured.length > 0 && (
        <section className="bg-[var(--paper)]">
          <div className="page-width section-space">
            <div className="flex items-center justify-between gap-4 mb-7">
              <h2 className="display section-title">
                Featured <em>inventory</em>
              </h2>
              <Link to="/inventory" className="text-link">
                All listings <ArrowRight />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link to="/inventory" className="action bg-ink text-white hover:bg-metal">
                All {products.length} listings <ArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}
      <section className="grid bg-ink text-white md:grid-cols-2">
        {[
          { to: "/sell", image: "lineup", title: "Sell your bike", action: "Request an offer" },
          {
            to: "/repairs",
            image: "service",
            title: "Visit the workshop",
            action: "Book a repair",
          },
        ].map((x) => (
          <Link
            key={x.to}
            to={x.to}
            className="group relative isolate flex min-h-72 flex-col justify-end overflow-hidden p-[6vw] lg:min-h-100"
          >
            <img
              className="absolute inset-0 -z-20 size-full object-cover object-right transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              src={`/showroom/${x.image}.webp`}
              alt=""
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/40 to-transparent" />
            <h2 className="display section-title">{x.title}</h2>
            <span className="text-link mt-4">
              {x.action}
              <ArrowUpRight />
            </span>
          </Link>
        ))}
      </section>
      <section className="page-width section-space grid items-center gap-10 md:grid-cols-2 lg:gap-20">
        <img
          src="/showroom/workshop.webp"
          width="640"
          height="640"
          alt="Mechanic servicing a motorcycle engine"
          loading="lazy"
          className="aspect-[4/3] w-full rounded-sm object-cover"
        />
        <div>
          <p className="eyeline text-[var(--accent-deep)]">Ets. Joseph Abou Diwan</p>
          <h2 className="display mt-4 text-5xl sm:text-6xl">
            Since <em>2006</em>
          </h2>
          <p className="mt-6 max-w-lg leading-relaxed text-muted-foreground">{s["about"]}</p>
          <Link to="/about" className="text-link mt-7">
            Our story <ArrowUpRight />
          </Link>
        </div>
      </section>
      {/* Contact strip */}
      <section className="border-t border-border bg-[var(--paper)]">
        <div className="page-width grid gap-8 py-16 sm:grid-cols-2 lg:grid-cols-4">
          <div className="md:col-span-1">
            <h2 className="display text-4xl">
              Visit the <em>showroom</em>
            </h2>
            <Link to="/contact" className="text-link mt-4">
              Contact us
              <ArrowUpRight />
            </Link>
          </div>
          <div className="flex gap-3">
            <Clock className="mt-1 h-5 w-5 shrink-0" />
            <p className="whitespace-pre-line text-sm">{s["hours"]}</p>
          </div>
          <div className="flex gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0" />
            <div className="text-sm">
              <p>{s["address"]}</p>
              {s["maps"] && (
                <a
                  href={s["maps"]}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium underline"
                >
                  Get directions
                </a>
              )}
            </div>
          </div>
          <div className="space-y-3">
            {s["phone"] && (
              <a href={`tel:${s["phone"]}`} className="flex gap-3 text-sm">
                <Phone className="h-5 w-5" />
                {s["phone"]}
              </a>
            )}
            <SocialLinks settings={s} />
          </div>
        </div>
      </section>
    </div>
  );
}
