import type { D1Database, R2Bucket } from "@cloudflare/workers-types";
import type { Category, Product, Inquiry, Settings } from "@/lib/site";
import type { InquiryInput } from "@/lib/inquiries.functions";

export type Store = { DB: D1Database; MEDIA: R2Bucket };
type Bindings = Partial<Store> & { SHOWROOM_STORAGE?: string };
// Nitro's Cloudflare module provides the bindings for each fetch, including SSR and server functions.
export function bindings(): Bindings {
  return (globalThis as typeof globalThis & { __env__?: Bindings }).__env__ ?? {};
}

export async function activeStore(env = bindings()): Promise<Store | null> {
  const { DB, MEDIA, SHOWROOM_STORAGE } = env;
  // Unbound Lovable previews keep using the original service. Never fall back on a D1 error.
  if (!import.meta.env["SHOWROOM_D1_REQUIRED"] && !SHOWROOM_STORAGE && !DB && !MEDIA) return null;
  if (!DB || !MEDIA || SHOWROOM_STORAGE !== "d1") throw new Error("Incomplete showroom bindings");
  const ready = await DB.prepare(
    "SELECT value FROM showroom_import WHERE name='state'",
  ).first<string>("value");
  if (ready !== "complete") throw new Error("Showroom migration has not been verified");
  return { DB, MEDIA };
}

type DbProduct = Omit<Product, "images" | "featured" | "price_on_request"> & {
  images: string;
  featured: number;
  price_on_request: number;
};
function unpack(p: DbProduct): Product {
  return {
    ...p,
    images: JSON.parse(p.images),
    featured: !!p.featured,
    price_on_request: !!p.price_on_request,
  };
}
export async function products(db: D1Database, staff = false) {
  const query = staff
    ? "SELECT * FROM products ORDER BY updated_at DESC"
    : "SELECT * FROM products WHERE status IN ('available','reserved','sold') ORDER BY sort_order,created_at DESC";
  return (await db.prepare(query).all<DbProduct>()).results.map(unpack);
}
export async function product(db: D1Database, slug: string) {
  const row = await db
    .prepare("SELECT * FROM products WHERE slug=? AND status IN ('available','reserved','sold')")
    .bind(slug)
    .first<DbProduct>();
  return row ? unpack(row) : null;
}
export async function categories(db: D1Database) {
  return (await db.prepare("SELECT * FROM categories ORDER BY sort_order,name").all<Category>())
    .results;
}
export async function settings(db: D1Database): Promise<Settings> {
  const rows = await db
    .prepare("SELECT key,value FROM site_settings")
    .all<{ key: string; value: string }>();
  return Object.fromEntries(rows.results.map((r) => [r.key, r.value]));
}
export async function roleFor(db: D1Database, userId: string) {
  return db
    .prepare("SELECT role FROM user_roles WHERE user_id=? ORDER BY role LIMIT 1")
    .bind(userId)
    .first<"admin" | "staff">("role");
}
export async function workspace(db: D1Database) {
  const [items, groups, config, requests] = await Promise.all([
    products(db, true),
    categories(db),
    settings(db),
    db
      .prepare("SELECT * FROM inquiries ORDER BY created_at DESC,id")
      .all<Omit<Inquiry, "details"> & { details: string }>(),
  ]);
  return {
    products: items,
    categories: groups,
    settings: config,
    inquiries: requests.results.map((i) => ({ ...i, details: JSON.parse(i.details) })),
  };
}
export async function createInquiry(db: D1Database, input: InquiryInput) {
  await db
    .prepare(
      `INSERT INTO inquiries (id,kind,name,phone,email,message,product_id,details,created_at)
 VALUES(?,?,?,?,?,?,?,?,?)`,
    )
    .bind(
      crypto.randomUUID(),
      input.kind,
      input.name,
      input.phone,
      input.email || null,
      input.message || null,
      input.product_id ?? null,
      JSON.stringify(input.details ?? {}),
      new Date().toISOString(),
    )
    .run();
}
