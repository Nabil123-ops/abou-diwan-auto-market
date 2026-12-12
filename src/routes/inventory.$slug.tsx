import { listingHead } from "@/lib/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { SaveBike } from "@/components/site/SavedBikes";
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
    return {
      title: p.title,
      slug: p.slug,
      image: cover ? listingImageUrl(cover) : null,
      price: formatPrice(p),
      amount: p.price_on_request ? null : p.price,
      status: p.status,
      year: p.year,
      brand: p.brand,
      condition: p.condition,
    };
  },
  head: ({ loaderData }) =>
    loaderData
      ? listingHead(loaderData)
      : {
          meta: [
            { title: "Listing not found | Abou Diwan" },
            { name: "robots", content: "noindex" },
          ],
        },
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
  ];
  return (
    <div className="page-width py-10">
      <div className="flex items-center justify-between">
        <Link
          to="/inventory"
          className="text-sm font-semibold text-muted-foreground hover:underline"
        >
          ← All inventory
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/inventory" search={{ saved: true }} className="text-sm font-semibold">
            Saved bikes
          </Link>
          <SaveBike title={p.title} id={p.id} />
        </div>
      </div>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
        <ListingGallery key={slug} photos={listingPhotos(p.images)} title={p.title} />
        <div className="min-w-0 wrap-anywhere">
          <p className="kicker">
            <span className="slashes" />
            {[p.brand, p.year].filter(Boolean).join(" · ")}
          </p>
          <h1 dir="auto" className="mt-3 race-title text-5xl sm:text-6xl">
            {p.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <p className="text-3xl font-bold tracking-tight">{formatPrice(p)}</p>
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold capitalize">
              <span
                className={
                  p.status === "available"
                    ? "size-2 rounded-full bg-emerald-600"
                    : "size-2 rounded-full bg-amber-600"
                }
              />
              {p.status}
            </span>
          </div>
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
          <h2 className="mt-9 race-title text-2xl">Specifications</h2>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            {specs
              .filter(([, v]) => v != null && v !== "")
              .map(([k, v]) => (
                <div key={k} className="rounded-lg bg-secondary px-4 py-3 text-sm">
                  <dt className="mb-1 text-xs text-muted-foreground">{k}</dt>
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
      <div id="book" className="mx-auto mt-16 max-w-2xl">
        <InquiryForm
          kind="viewing"
          header={
            <div>
              <p className="kicker mb-3">
                <span className="slashes" />
                Mansourieh showroom
              </p>
              <h2 className="race-title text-4xl">Book a viewing or order</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {p.title} · {formatPrice(p)}
              </p>
            </div>
          }
          productId={p.id}
          extra={[{ name: "date", label: "Preferred date", type: "date" }]}
          submitLabel="Send request"
        />
      </div>
    </div>
  );
}
