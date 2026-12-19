import { listingImageUrl, listingPhotos } from "./listing-images";
import {
  readProducts,
  readCategories,
  readSettings,
  readProduct,
} from "@/cloudflare/catalog.functions";
import { queryOptions } from "@tanstack/react-query";

export { listingImageUrl, listingPhotos };
export type Product = {
  brand: string | null;
  category_id: string | null;
  condition: string;
  created_at: string;
  description: string | null;
  engine_cc: string | null;
  featured: boolean;
  fuel_type: string | null;
  id: string;
  images: string[];
  mileage_km: number | null;
  model: string | null;
  price: number | null;
  price_on_request: boolean;
  slug: string;
  sort_order: number;
  source_url: string | null;
  status: string;
  stock_number: string | null;
  title: string;
  transmission: string | null;
  updated_at: string;
  vehicle_type: string | null;
  year: number | null;
};
export type Category = {
  created_at: string;
  description: string | null;
  id: string;
  image_url: string | null;
  name: string;
  slug: string;
  sort_order: number;
};
export type Inquiry = {
  created_at: string;
  details: Record<string, unknown>;
  email: string | null;
  id: string;
  kind: string;
  message: string | null;
  name: string;
  phone: string;
  product_id: string | null;
  staff_notes: string | null;
  status: string;
};
export type Settings = Record<string, string>;

export const settingsQuery = () =>
  queryOptions({
    queryKey: ["settings"],
    queryFn: async (): Promise<Settings> => {
      return readSettings();
    },
    staleTime: 60_000,
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: async (): Promise<Category[]> => {
      return readCategories();
    },
    staleTime: 60_000,
  });

export const productsQuery = () =>
  queryOptions({
    queryKey: ["products"],
    queryFn: async (): Promise<Product[]> => {
      return readProducts();
    },
    staleTime: 30_000,
  });

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: async (): Promise<Product | null> => {
      return (await readProduct({ data: slug })).item;
    },
  });

export function formatPrice(p: Pick<Product, "price" | "price_on_request">): string {
  if (p.price_on_request || p.price == null) return "Price on request";
  return `$${Number(p.price).toLocaleString("en-US")}`;
}

/** Digits only, so wa.me accepts it. Returns null when no number is configured. */
export function whatsappLink(number: string | undefined, text: string): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Preserve international prefixes and expand locally entered Lebanese numbers. */
export function inquiryNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (phone.trim().startsWith("+")) return digits;
  if (/^0?3\d{6}$/.test(digits) || /^0?[78]\d{7}$/.test(digits))
    return "961" + digits.replace(/^0/, "");
  return digits;
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  );
}

export const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};

export const INQUIRY_KINDS: Record<string, string> = {
  contact: "Contact",
  viewing: "Viewing / Order",
  offer: "Sell offer",
  repair: "Repair booking",
};

export const INQUIRY_STATUSES = [
  "new",
  "in_progress",
  "offer_sent",
  "confirmed",
  "closed",
] as const;

const covers: Record<string, string> = {
  "new-motorcycles": "/showroom/new-motorcycles.webp",
  "used-motorcycles": "/showroom/used-motorcycles.webp",
  atvs: "/showroom/atvs.webp",
  accessories: "/showroom/accessories.webp",
  "spare-parts": "/showroom/spare-parts.webp",
};

export function categoryCover(c: Category, products: Product[]) {
  const product = products.find(
    (p) => p.category_id === c.id && p.status !== "draft" && p.images.length,
  );
  return (
    c.image_url ||
    covers[c.slug] ||
    (product ? listingImageUrl(listingPhotos(product.images)[0]!) : "/showroom/lineup.webp")
  );
}
