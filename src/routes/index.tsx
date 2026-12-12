import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { ShowroomHero } from "@/components/site/ShowroomHero";
import { categoriesQuery, productsQuery, settingsQuery } from "@/lib/site";
import { ProductCard } from "@/components/site/ProductCard";
import { SocialLinks } from "@/components/site/SocialLinks";
const covers: Record<string, string> = {
  "new-motorcycles": "/showroom/new-motorcycles.webp",
  "used-motorcycles": "/showroom/used-motorcycles.webp",
  atvs: "/showroom/atvs.webp",
  accessories: "/showroom/accessories.webp",
  "spare-parts": "/showroom/spare-parts.webp",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ets. Joseph Abou Diwan — Find your next motorcycle" },
      {
        name: "description",
        content:
          "Browse new and used motorcycles and ATVs, sell your bike, or book a repair. Mansourieh, Lebanon — since 2006.",
      },
      { property: "og:title", content: "Ets. Joseph Abou Diwan — Find your next motorcycle" },
      {
        property: "og:description",
        content: "New and used motorcycles, trade-ins and repairs since 2006.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([
      queryClient.ensureQueryData(productsQuery()),
      queryClient.ensureQueryData(categoriesQuery()),
      queryClient.ensureQueryData(settingsQuery()),
    ]);
  },
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const { data: s } = useSuspenseQuery(settingsQuery());
  const featured = [
    ...products.filter((p) => p.featured),
    ...products.filter((p) => !p.featured),
  ].slice(0, 6);
  const countFor = (id: string) => products.filter((p) => p.category_id === id).length;
  return (
    <>
      <ShowroomHero title={s["hero_title"]} />
      <section id="categories" className="page-width section-space">
        <div className="section-heading">
          <h2>
            <span className="slashes" />
            Shop by category
          </h2>
          <Link to="/inventory" className="text-link">
            View all <ArrowRight />
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((c) => {
            const count = countFor(c.id);
            const img =
              c.image_url ||
              covers[c.slug] ||
              products.find((p) => p.category_id === c.id)?.images[0] ||
              "/showroom/lineup.webp";
            return (
              <Link
                key={c.id}
                to="/inventory"
                search={{ category: c.slug }}
                className="category-tile group"
              >
                <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" />
                <ArrowUpRight className="absolute top-4 right-4 size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                <div className="relative">
                  <h3 className="race-title text-[clamp(1.3rem,1.8vw,2rem)] leading-tight">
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
        <section className="bg-secondary">
          <div className="page-width section-space">
            <div className="section-heading">
              <h2>
                <span className="slashes" />
                Featured inventory
              </h2>
              <Link to="/inventory" className="text-link">
                View all <ArrowRight />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link to="/inventory" className="action bg-ink text-white hover:bg-accent">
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
            <h2 className="race-title text-4xl lg:text-6xl">{x.title}</h2>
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
          alt="Mechanic working on a motorcycle"
          loading="lazy"
          className="aspect-[4/3] w-full rounded-xl object-cover"
        />
        <div>
          <p className="kicker">
            <span className="slashes" />
            Ets. Joseph Abou Diwan
          </p>
          <h2 className="race-title mt-3 text-5xl sm:text-6xl">Since 2006</h2>
          <p className="mt-6 max-w-lg leading-relaxed text-muted-foreground">{s["about"]}</p>
          <Link to="/about" className="text-link mt-7">
            Our story <ArrowUpRight />
          </Link>
        </div>
      </section>
      {/* Contact strip */}
      <section className="border-t border-border bg-secondary">
        <div className="page-width grid gap-8 py-16 sm:grid-cols-2 lg:grid-cols-4">
          <div className="md:col-span-1">
            <h2 className="race-title text-4xl">Visit the showroom</h2>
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
    </>
  );
}
