import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { ListingGallery } from "@/components/site/ListingGallery";
import {
  listingImageUrl,
  listingPhotos,
  formatPrice,
  productQuery,
  settingsQuery,
  whatsappLink,
} from "@/lib/site";
import { InquiryForm } from "@/components/site/InquiryForm";
import { WhatsAppIcon } from "@/components/site/Icons";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/inventory/$slug")({
  loader: async ({ context: { queryClient }, params }) => {
    const [p] = await Promise.all([
      queryClient.ensureQueryData(productQuery(params.slug)),
      queryClient.ensureQueryData(settingsQuery()),
    ]);
    if (!p) throw notFound();
    const cover = listingPhotos(p.images)[0];
    return { title: p.title, image: cover ? listingImageUrl(cover) : null, price: formatPrice(p) };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — ${loaderData.price} | Ets. Joseph Abou Diwan` },
          {
            name: "description",
            content: `${loaderData.title} for sale at Ets. Joseph Abou Diwan, Mansourieh. ${loaderData.price}.`,
          },
          { property: "og:title", content: `${loaderData.title} — ${loaderData.price}` },
          { property: "og:description", content: "Available now at Ets. Joseph Abou Diwan." },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(loaderData.image
            ? [
                { property: "og:image", content: loaderData.image },
                { name: "twitter:image", content: loaderData.image },
              ]
            : []),
        ]
      : [{ title: "Motorcycle — Ets. Joseph Abou Diwan" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="py-32 text-center">
      <p className="font-display text-4xl">Listing not found</p>
      <Link to="/inventory" className="mt-4 inline-block underline">
        Back to inventory
      </Link>
    </div>
  ),
  errorComponent: () => <div className="py-32 text-center">Could not load this listing.</div>,
  component: Detail,
});

function Detail() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  const { data: s } = useSuspenseQuery(settingsQuery());
  const [link, setLink] = useState("");
  useEffect(() => {
    setLink(window.location.href);
  }, [slug]);
  if (!p) return null;
  const wa = whatsappLink(
    s["whatsapp"],
    `Hello, I'm interested in the ${[p.title, p.year, p.stock_number].filter(Boolean).join(" · ")}. ${link}`,
  );
  const specs: [string, string | number | null | undefined][] = [
    ["Brand", p.brand],
    ["Model", p.model],
    ["Year", p.year],
    ["Engine", p.engine_cc ? `${p.engine_cc} cc` : null],
    ["Condition", p.condition],
    ["Type", p.vehicle_type],
    ["Fuel", p.fuel_type],
    ["Mileage", p.mileage_km != null ? `${p.mileage_km.toLocaleString("en-US")} km` : null],
    ["Transmission", p.transmission],
    ["Stock #", p.stock_number],
    ["Availability", p.status],
  ];
  return (
    <div className="page-width py-10">
      <Link to="/inventory" className="text-sm font-semibold text-muted-foreground hover:underline">
        ← All inventory
      </Link>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
        <ListingGallery key={slug} photos={listingPhotos(p.images)} title={p.title} />
        <div className="min-w-0 wrap-anywhere">
          <p className="kicker">
            <span className="slashes" />
            {[p.brand, p.year].filter(Boolean).join(" · ")}
          </p>
          <h1 dir="auto" className="mt-3 font-display text-4xl sm:text-5xl">
            {p.title}
          </h1>
          <p className="mt-4 text-3xl font-bold tracking-tight">{formatPrice(p)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-13 flex-1 bg-accent hover:bg-ink">
              <a href="#book">Book a viewing</a>
            </Button>
            {wa && (
              <Button asChild size="lg" variant="outline" className="h-13 flex-1">
                <a href={wa} target="_blank" rel="noreferrer">
                  <WhatsAppIcon />
                  Ask on WhatsApp
                </a>
              </Button>
            )}
          </div>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {specs
              .filter(([, v]) => v != null && v !== "")
              .map(([k, v]) => (
                <div key={k} className="flex justify-between py-3 text-sm">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
          </dl>
          {p.description && (
            <p className="mt-6 whitespace-pre-line leading-relaxed" dir="auto">
              {p.description}
            </p>
          )}
        </div>
      </div>
      <div id="book" className="mx-auto mt-16 max-w-2xl scroll-mt-24">
        <h2 className="mb-6 font-display text-3xl">Book a viewing or order</h2>
        <InquiryForm
          kind="viewing"
          productId={p.id}
          extra={[{ name: "date", label: "Preferred date", type: "date" }]}
          submitLabel="Send request"
        />
      </div>
    </div>
  );
}
