import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestUrl } from "@tanstack/react-start/server";
import type { Settings } from "./site";

const origin = createIsomorphicFn()
  .server(() => getRequestUrl().origin)
  .client(() => window.location.origin);
const business = "Ets. Joseph Abou Diwan";
export const pages = {
  "/": [
    "Motorcycles in Lebanon | Ets. Joseph Abou Diwan",
    "Shop new and used motorcycles, scooters and ATVs in Mansourieh, Lebanon. Sell your bike or book workshop service with Ets. Joseph Abou Diwan, established in 2006.",
    "sport",
  ],
  "/inventory": [
    "New & Used Motorcycles for Sale in Lebanon | Abou Diwan",
    "Compare motorcycles, scooters and ATVs for sale in Mansourieh, Lebanon. Filter by brand, price and condition, view photos and request a showroom visit.",
    "lineup",
  ],
  "/sell": [
    "Sell Your Motorcycle in Lebanon | Abou Diwan, Mansourieh",
    "Get an offer for your motorcycle in Lebanon. Share the make, model, year and mileage with our Mansourieh team and arrange an inspection or trade-in.",
    "lineup",
  ],
  "/repairs": [
    "Motorcycle Repairs in Mansourieh, Lebanon | Abou Diwan",
    "Book motorcycle repairs and servicing in Mansourieh, Metn. Request diagnostics, oil changes, brake service, tires or electrical repairs with Ets. Joseph Abou Diwan.",
    "service",
  ],
  "/contact": [
    "Contact Abou Diwan | Mansourieh Motorcycle Showroom, Lebanon",
    "Call or WhatsApp Ets. Joseph Abou Diwan in Mansourieh, Lebanon. Find showroom hours and directions, ask about a bike or arrange a workshop visit.",
    "lineup",
  ],
  "/about": [
    "Motorcycle Dealer in Mansourieh Since 2006 | Abou Diwan",
    "Meet Ets. Joseph Abou Diwan, a motorcycle dealer and workshop in Mansourieh, Lebanon, offering new and used bikes, trade-ins, parts and repairs since 2006.",
    "service",
  ],
} as const;

function tags(path: string, title: string, description: string, image: string, product = false) {
  const url = new URL(path, origin()).href;
  const photo = new URL(image, origin()).href;
  return {
    links: [{ rel: "canonical", href: url }],
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "index,follow,max-image-preview:large" },
      { property: "og:site_name", content: business },
      { property: "og:type", content: product ? "product" : "website" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: photo },
      { property: "og:image:alt", content: title },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: photo },
    ],
  };
}

export function pageHead(path: keyof typeof pages, settings?: Settings) {
  const [title, description, image] = pages[path];
  const head = tags(path, title, description, "/showroom/" + image + ".webp");
  const base = origin();
  const dealer = {
    "@context": "https://schema.org",
    "@type": "MotorcycleDealer",
    "@id": base + "/#dealer",
    name: business,
    url: base + "/",
    foundingDate: "2006",
    image: base + "/showroom/lineup.webp",
    logo: base + "/favicon.png",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mansourieh",
      addressRegion: "Mount Lebanon",
      addressCountry: "LB",
    },
    areaServed: "Lebanon",
    ...(settings?.["phone"] ? { telephone: settings["phone"] } : {}),
    ...(settings?.["maps"] ? { hasMap: settings["maps"] } : {}),
    sameAs: ["instagram", "tiktok", "facebook"]
      .map((k) => settings?.[k])
      .filter((x): x is string => !!x),
  };
  const data =
    path === "/" || path === "/contact" || path === "/about"
      ? dealer
      : path === "/inventory"
        ? {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            description,
            url: base + path,
          }
        : {
            "@context": "https://schema.org",
            "@type": "Service",
            name: title,
            description,
            url: base + path,
            areaServed: "Lebanon",
            provider: { "@id": dealer["@id"] },
          };
  return {
    ...head,
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(data).replaceAll("<", "\\u003c") },
    ],
  };
}

type Listing = {
  title: string;
  slug: string;
  image: string | null;
  price: string;
  amount: number | null;
  status: string;
  condition: string;
  year: number | null;
  brand: string | null;
};
export function listingHead(item: Listing) {
  const title = item.title + " for Sale in Lebanon | Abou Diwan";
  const description =
    [item.condition, item.year, item.title].filter(Boolean).join(" ") +
    " in Mansourieh, Lebanon. " +
    item.price +
    ". View photos and specifications or contact Ets. Joseph Abou Diwan about availability.";
  const path = "/inventory/" + encodeURIComponent(item.slug);
  const head = tags(path, title, description, item.image || "/showroom/lineup.webp", true);
  const url = origin() + path;
  const availability =
    item.status === "available" ? "InStock" : item.status === "sold" ? "SoldOut" : "OutOfStock";
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    url,
    description,
    ...(item.image ? { image: new URL(item.image, origin()).href } : {}),
    ...(item.brand ? { brand: { "@type": "Brand", name: item.brand } } : {}),
    ...(item.amount != null
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: item.amount,
            priceCurrency: "USD",
            availability: "https://schema.org/" + availability,
            itemCondition:
              "https://schema.org/" + (item.condition === "New" ? "NewCondition" : "UsedCondition"),
            seller: { "@id": origin() + "/#dealer" },
          },
        }
      : {}),
  };
  return {
    ...head,
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(data).replaceAll("<", "\\u003c") },
    ],
  };
}
