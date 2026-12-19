import { businessName as business, businessAliases, canonicalOrigin } from "./site-identity";
import type { Settings } from "./site";

const origin = () => canonicalOrigin;
export const pages = {
  "/": [
    "ETS Joseph Abou Diwan | Motorcycles in Mansourieh, Lebanon",
    "Official website of ETS Joseph Abou Diwan in Mansourieh, Lebanon. Shop new and used motorcycles, scooters and ATVs, find spare parts or book motorcycle repairs.",
    "sport",
  ],
  "/inventory": [
    "Motorcycles for Sale in Lebanon | ETS Joseph Abou Diwan",
    "Compare motorcycles, scooters and ATVs for sale in Mansourieh, Lebanon. Filter by brand, price and condition, view photos and request a showroom visit.",
    "lineup",
  ],
  "/sell": [
    "Sell Your Motorcycle in Lebanon | ETS Joseph Abou Diwan",
    "Get an offer for your motorcycle in Lebanon. Share the make, model, year and mileage with our Mansourieh team and arrange an inspection or trade-in.",
    "lineup",
  ],
  "/repairs": [
    "Motorcycle Repairs in Mansourieh | ETS Joseph Abou Diwan",
    "Book motorcycle repairs and servicing in Mansourieh, Metn. Request diagnostics, oil changes, brake service, tires or electrical repairs with ETS Joseph Abou Diwan.",
    "service",
  ],
  "/contact": [
    "Contact ETS Joseph Abou Diwan | Mansourieh, Lebanon",
    "Call or WhatsApp ETS Joseph Abou Diwan in Mansourieh, Lebanon. Find showroom hours and directions, ask about a bike or arrange a workshop visit.",
    "lineup",
  ],
  "/about": [
    "About ETS Joseph Abou Diwan | Mansourieh Motorcycle Dealer",
    "Meet ETS Joseph Abou Diwan, a motorcycle dealer and workshop in Mansourieh, Lebanon, offering new and used bikes, trade-ins, parts and repairs since 2006.",
    "lineup",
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
      { property: "og:locale", content: "en_LB" },
      { name: "twitter:image:alt", content: title },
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

const pageTypes = {
  "/": "WebPage",
  "/contact": "ContactPage",
  "/about": "AboutPage",
  "/inventory": "CollectionPage",
  "/repairs": "WebPage",
  "/sell": "WebPage",
} as const;
const labels = {
  "/": "Home",
  "/inventory": "Inventory",
  "/contact": "Contact",
  "/about": "About us",
  "/sell": "Sell your bike",
  "/repairs": "Repairs",
} as const;

function linkedData(data: unknown) {
  return { type: "application/ld+json", children: JSON.stringify(data).replaceAll("<", "\\u003c") };
}

function breadcrumbs(base: string, items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([path, name], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: base + path,
    })),
  };
}

export function pageHead(path: keyof typeof pages, settings?: Settings) {
  const [title, description, image] = pages[path];
  const base = origin();
  const head = tags(path, title, description, "/showroom/" + image + ".webp");
  const coordinates = settings?.["maps"]?.match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:&|$)/);
  const dealer = {
    "@type": "MotorcycleDealer",
    "@id": base + "/#dealer",
    name: business,
    alternateName: businessAliases,
    url: base + "/",
    foundingDate: "2006",
    description: pages["/"][1],
    knowsAbout: [
      "Motorcycle sales",
      "Scooters",
      "ATVs",
      "Motorcycle spare parts",
      "Motorcycle service and repair",
    ],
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
    ...(coordinates
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: Number(coordinates[1]),
            longitude: Number(coordinates[2]),
          },
        }
      : {}),
    sameAs: ["instagram", "tiktok", "facebook"].map((k) => settings?.[k]).filter(Boolean),
  };
  const site = {
    "@type": "WebSite",
    "@id": base + "/#website",
    name: business,
    alternateName: businessAliases,
    url: base + "/",
    publisher: { "@id": dealer["@id"] },
  };
  const entity =
    path === "/sell" || path === "/repairs"
      ? {
          "@type": "Service",
          name:
            path === "/sell" ? "Motorcycle sales and trade-ins" : "Motorcycle service and repairs",
          description,
          url: base + path,
          areaServed: "Lebanon",
          provider: { "@id": dealer["@id"] },
        }
      : path === "/inventory"
        ? undefined
        : { "@id": dealer["@id"] };
  const page = {
    "@type": pageTypes[path],
    "@id": base + path + "#page",
    url: base + path,
    name: title,
    description,
    inLanguage: "en-LB",
    isPartOf: { "@id": site["@id"] },
    mainEntity: entity,
  };
  const scripts = [
    linkedData({ "@context": "https://schema.org", "@graph": [site, dealer, page] }),
  ];
  if (path !== "/")
    scripts.push(
      linkedData(
        breadcrumbs(base, [
          ["/", "Home"],
          [path, labels[path]],
        ]),
      ),
    );
  return { ...head, scripts };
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
  const title =
    item.title +
    (item.status === "available"
      ? " for Sale in Lebanon"
      : item.status === "sold"
        ? " – Sold"
        : " – Reserved") +
    " | ETS Joseph Abou Diwan";
  const description =
    [item.condition, item.year, item.title].filter(Boolean).join(" ") +
    " in Mansourieh, Lebanon. " +
    item.price +
    ". View photos and specifications or contact ETS Joseph Abou Diwan about availability.";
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
            seller: { "@type": "MotorcycleDealer", name: business, "@id": origin() + "/#dealer" },
          },
        }
      : {}),
  };
  return {
    ...head,
    scripts: [
      linkedData(data),
      linkedData(
        breadcrumbs(origin(), [
          ["/", "Home"],
          ["/inventory", "Inventory"],
          [path, item.title],
        ]),
      ),
    ],
  };
}
