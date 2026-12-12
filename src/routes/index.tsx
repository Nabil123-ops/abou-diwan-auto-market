import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";
import hero from "@/assets/showroom_hero.jpg.asset.json";
import row from "@/assets/showroom_row.jpg.asset.json";
import keys from "@/assets/key_handover.jpg.asset.json";
import workshop from "@/assets/workshop.jpg.asset.json";
import { categoriesQuery, productsQuery, settingsQuery } from "@/lib/site";
import { ProductCard } from "@/components/site/ProductCard";
import { SocialLinks } from "@/components/site/SocialLinks";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ets. Joseph Abou Diwan — Find your next motorcycle" },
      { name: "description", content: "Browse new and used motorcycles and ATVs, sell your bike, or book a repair. Mansourieh, Lebanon — since 2006." },
      { property: "og:title", content: "Ets. Joseph Abou Diwan — Find your next motorcycle" },
      { property: "og:description", content: "New and used motorcycles, trade-ins and repairs since 2006." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(productsQuery()),
      queryClient.ensureQueryData(categoriesQuery()),
      queryClient.ensureQueryData(settingsQuery()),
    ]),
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const { data: s } = useSuspenseQuery(settingsQuery());
  const featured = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].slice(0, 6);
  const countFor = (id: string) => products.filter((p) => p.category_id === id).length;
  const coverFor = (id: string, fallback: string) =>
    categories.find((c) => c.id === id)?.image_url || products.find((p) => p.category_id === id)?.images[0] || fallback;

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <img src={hero.url} alt="Sport motorcycle under a spotlight in a dark showroom" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-hero-fade" />
        <div className="mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-center px-6 py-24">
          <p className="animate-fade-up font-display text-sm tracking-[0.4em] text-ink-muted">Est. 2006 · Mansourieh, Lebanon</p>
          <h1 className="mt-4 max-w-3xl animate-fade-up font-display text-5xl font-bold leading-[0.95] [animation-delay:120ms] sm:text-7xl lg:text-8xl">
            {s["hero_title"] || "Find your next motorcycle."}
          </h1>
          <p className="mt-6 max-w-lg animate-fade-up text-lg text-ink-muted [animation-delay:240ms]">
            New and used motorcycles, ATVs, accessories and expert repairs — all under one roof.
          </p>
          <div className="mt-10 flex animate-fade-up flex-wrap gap-4 [animation-delay:360ms]">
            <Button asChild size="lg" className="h-14 bg-ink-foreground px-8 font-display tracking-widest text-ink hover:bg-ink-foreground/90">
              <Link to="/inventory">Browse Motorcycles <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-14 border-ink-foreground/40 bg-transparent px-8 font-display tracking-widest text-ink-foreground hover:bg-ink-foreground hover:text-ink">
              <Link to="/sell">Sell Your Motorcycle</Link>
            </Button>
          </div>
          <div className="mt-16 flex gap-10 font-display">
            <div><p className="text-4xl">{products.length}+</p><p className="text-xs tracking-[0.3em] text-ink-muted">In stock</p></div>
            <div><p className="text-4xl">{new Date().getFullYear() - 2006}</p><p className="text-xs tracking-[0.3em] text-ink-muted">Years</p></div>
            <div><p className="text-4xl">3</p><p className="text-xs tracking-[0.3em] text-ink-muted">Sell · Buy · Repair</p></div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl sm:text-5xl">Shop by category</h2>
          <Link to="/inventory" className="hidden font-display text-sm tracking-widest underline-offset-4 hover:underline sm:block">View all</Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c) => (
            <Link key={c.id} to="/inventory" search={{ category: c.slug }} className="group relative aspect-[3/4] overflow-hidden bg-ink text-ink-foreground">
              <img src={coverFor(c.id, row.url)} alt={c.name} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-90" />
              <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/20 to-transparent" />
              <div className="absolute bottom-0 p-5">
                <p className="font-display text-2xl leading-tight">{c.name}</p>
                <p className="text-xs tracking-[0.25em] text-ink-muted">{countFor(c.id)} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-secondary py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-display text-4xl sm:text-5xl">Featured inventory</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
          <div className="mt-10 text-center">
            <Button asChild size="lg" className="h-14 px-10 font-display tracking-widest"><Link to="/inventory">See all {products.length} motorcycles</Link></Button>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-ink py-20 text-ink-foreground">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-display text-4xl sm:text-6xl">We sell. We buy. We repair.</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { img: row.url, t: "We sell", d: "New and used motorcycles and ATVs, ready to ride.", cta: "Explore Inventory", to: "/inventory" as const },
              { img: keys.url, t: "We buy", d: "Get a fair, fast offer for your motorcycle.", cta: "Get an Offer", to: "/sell" as const },
              { img: workshop.url, t: "We repair", d: "Diagnostics, maintenance, brakes, tires and electrics.", cta: "Request a Repair", to: "/repairs" as const },
            ].map((x) => (
              <div key={x.t} className="group border border-metal">
                <div className="aspect-[4/3] overflow-hidden"><img src={x.img} alt={x.t} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
                <div className="p-6">
                  <h3 className="font-display text-3xl">{x.t}</h3>
                  <p className="mt-2 text-ink-muted">{x.d}</p>
                  <Link to={x.to} className="mt-6 inline-flex items-center font-display text-sm tracking-widest hover:underline">{x.cta} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About preview */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2">
        <img src={row.url} alt="Our showroom" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        <div>
          <p className="font-display text-sm tracking-[0.4em] text-muted-foreground">About us</p>
          <h2 className="mt-3 font-display text-5xl sm:text-6xl">Since 2006</h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{s["about"]}</p>
          <Button asChild variant="outline" size="lg" className="mt-8 h-12 font-display tracking-widest"><Link to="/about">Our story</Link></Button>
        </div>
      </section>

      {/* Contact strip */}
      <section className="border-t border-border bg-secondary">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-4">
          <div className="md:col-span-1"><h2 className="font-display text-4xl">Visit the showroom</h2></div>
          <div className="flex gap-3"><Clock className="mt-1 h-5 w-5 shrink-0" /><p className="whitespace-pre-line text-sm">{s["hours"]}</p></div>
          <div className="flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0" /><div className="text-sm"><p>{s["address"]}</p>{s["maps"] && <a href={s["maps"]} target="_blank" rel="noreferrer" className="font-medium underline">Get directions</a>}</div></div>
          <div className="space-y-3">
            {s["phone"] && <a href={`tel:${s["phone"]}`} className="flex gap-3 text-sm"><Phone className="h-5 w-5" />{s["phone"]}</a>}
            <SocialLinks settings={s} />
          </div>
        </div>
      </section>
    </>
  );
}
