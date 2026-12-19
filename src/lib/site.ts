import { listingImageUrl, listingPhotos } from "./listing-images";
import {
  readProducts,
  readCategories,
  readSettings,
  readProduct,
} from "@/cloudflare/catalog.functions";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export { listingImageUrl, listingPhotos };
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Inquiry = Database["public"]["Tables"]["inquiries"]["Row"];
export type Settings = Record<string, string>;

export const settingsQuery = () =>
  queryOptions({
    queryKey: ["settings"],
    queryFn: async (): Promise<Settings> => {
      const cloud = await readSettings();
      if (cloud) return cloud;
      const { data, error } = await supabase.from("site_settings").select("key,value");
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
    },
    staleTime: 60_000,
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: async (): Promise<Category[]> => {
      const cloud = await readCategories();
      if (cloud) return cloud;
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 60_000,
  });

export const productsQuery = () =>
  queryOptions({
    queryKey: ["products"],
    queryFn: async (): Promise<Product[]> => {
      const cloud = await readProducts();
      if (cloud) return cloud;
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .neq("status", "draft")
        .order("sort_order")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 30_000,
  });

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: async (): Promise<Product | null> => {
      const cloud = await readProduct({ data: slug });
      if (cloud) return cloud.item;
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .neq("status", "draft")
        .maybeSingle();
      if (error) throw error;
      return data;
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
