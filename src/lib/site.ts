import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Inquiry = Database["public"]["Tables"]["inquiries"]["Row"];
export type Settings = Record<string, string>;

export const settingsQuery = () =>
  queryOptions({
    queryKey: ["settings"],
    queryFn: async (): Promise<Settings> => {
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
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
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

// OLX also publishes WebP thumbnails for these IDs. Some JPEG variants return 403.
export function listingImageUrl(src: string) {
  return src.replace(
    /^(https:\/\/images-prod\.olx-dubizzle\.com\/thumbnails\/\d+-800x600)\.jpeg$/,
    "$1.webp",
  );
}

// Some OLX galleries were imported with the last photo (often the dash)
// first. Restore the sequence for those galleries only, without mutating data.
export function listingPhotos(images: string[]) {
  const [first, ...rest] = images;
  if (!first || !rest.length) return images;
  const id = (src: string) =>
    Number(
      src.match(/^https:\/\/images-prod\.olx-dubizzle\.com\/thumbnails\/(\d+)-800x600\.jpeg$/)?.[1],
    );
  const firstId = id(first);
  // The cover can be out of sequence, followed by the remaining shots in order.
  const ids = rest.map(id);
  const wrapped = ids.every((value, i) => value < firstId && (i < 2 || value > ids[i - 1]!));
  if (!wrapped || (ids.length > 1 && ids[0]! >= ids.at(-1)!)) return images;
  return [...rest, first];
}
