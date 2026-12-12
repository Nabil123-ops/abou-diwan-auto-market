import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatPrice, productQuery, settingsQuery, whatsappLink } from "@/lib/site";
import { InquiryForm } from "@/components/site/InquiryForm";
import { WhatsAppIcon } from "@/components/site/Icons";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/inventory/$slug")({
  loader: async ({ context: { queryClient }, params }) => {
    const [p] = await Promise.all([queryClient.ensureQueryData(productQuery(params.slug)), queryClient.ensureQueryData(settingsQuery())]);
    if (!p) throw notFound();
    return { title: p.title, image: p.images[0] ?? null, price: formatPrice(p) };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — ${loaderData.price} | Ets. Joseph Abou Diwan` },
          { name: "description", content: `${loaderData.title} for sale at Ets. Joseph Abou Diwan, Mansourieh. ${loaderData.price}.` },
          { property: "og:title", content: `${loaderData.title} — ${loaderData.price}` },
          { property: "og:description", content: "Available now at Ets. Joseph Abou Diwan." },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(loaderData.image ? [{ property: "og:image", content: loaderData.image }, { name: "twitter:image", content: loaderData.image }] : []),
        ]
      : [{ title: "Motorcycle — Ets. Joseph Abou Diwan" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="py-32 text-center"><p className="font-display text-4xl">Listing not found</p><Link to="/inventory" className="mt-4 inline-block underline">Back to inventory</Link></div>
  ),
  errorComponent: () => <div className="py-32 text-center">Could not load this listing.</div>,
  component: Detail,
});

function Detail() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  const { data: s } = useSuspenseQuery(settingsQuery());
  const [idx, setIdx] = useState(0);
  const [full, setFull] = useState(false);
  if (!p) return null;
  const imgs = p.images;
  const cur = imgs[idx];
  const link = typeof window !== "undefined" ? window.location.href : "";
  const wa = whatsappLink(s["whatsapp"], `Hello, I'm interested in the ${p.title} (${p.year ?? ""}), stock #${p.stock_number ?? ""}. ${link}`);
  const specs: [string, string | number | null | undefined][] = [
    ["Brand", p.brand], ["Model", p.model], ["Year", p.year], ["Engine", p.engine_cc ? `${p.engine_cc} cc` : null],
    ["Condition", p.condition], ["Type", p.vehicle_type], ["Fuel", p.fuel_type], ["Mileage", p.mileage_km != null ? `${p.mileage_km.toLocaleString()} km` : null],
    ["Transmission", p.transmission], ["Stock #", p.stock_number], ["Availability", p.status],
  ];
  const step = (d: number) => setIdx((i) => (i + d + imgs.length) % imgs.length);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Link to="/inventory" className="font-display text-xs tracking-widest text-muted-foreground hover:underline">← All motorcycles</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <div>
          <button className="relative block aspect-[4/3] w-full overflow-hidden bg-muted" onClick={() => setFull(true)} aria-label="Open full-screen gallery">
            {cur && <img src={cur} alt={p.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
          </button>
          {imgs.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8">
              {imgs.map((u, i) => (
                <button key={u} onClick={() => setIdx(i)} className={`aspect-square overflow-hidden border-2 ${i === idx ? "border-primary" : "border-transparent opacity-70"}`} aria-label={`Photo ${i + 1}`}>
                  <img src={u} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{p.brand} · {p.year}</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">{p.title}</h1>
          <p className="mt-4 font-display text-4xl">{formatPrice(p)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-14 flex-1 font-display tracking-widest"><a href="#book">Book a Viewing</a></Button>
            {wa && <Button asChild size="lg" variant="outline" className="h-14 flex-1 font-display tracking-widest"><a href={wa} target="_blank" rel="noreferrer"><WhatsAppIcon className="mr-2 h-5 w-5" />Ask on WhatsApp</a></Button>}
          </div>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {specs.filter(([, v]) => v != null && v !== "").map(([k, v]) => (
              <div key={k} className="flex justify-between py-3 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium capitalize">{v}</dd></div>
            ))}
          </dl>
          {p.description && <p className="mt-6 whitespace-pre-line leading-relaxed" dir="auto">{p.description}</p>}
        </div>
      </div>
      <div id="book" className="mx-auto mt-16 max-w-2xl scroll-mt-24">
        <h2 className="mb-6 font-display text-3xl">Book a viewing or order</h2>
        <InquiryForm kind="viewing" productId={p.id} extra={[{ name: "date", label: "Preferred date", type: "date" }]} submitLabel="Send request" />
      </div>
      {full && cur && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95" role="dialog" aria-label="Gallery">
          <img src={cur} alt={p.title} referrerPolicy="no-referrer" className="max-h-[90vh] max-w-[95vw] object-contain" />
          <button className="absolute right-4 top-4 p-3 text-ink-foreground" onClick={() => setFull(false)} aria-label="Close"><X /></button>
          {imgs.length > 1 && <>
            <button className="absolute left-2 p-4 text-ink-foreground" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft className="h-8 w-8" /></button>
            <button className="absolute right-2 p-4 text-ink-foreground" onClick={() => step(1)} aria-label="Next"><ChevronRight className="h-8 w-8" /></button>
          </>}
        </div>
      )}
    </div>
  );
}
