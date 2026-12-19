import { z } from "zod";
import { accountFor, authentication } from "./auth.server";
import { activeStore, roleFor, workspace, type Store } from "./store.server";

const id = z.string().uuid();
const text = z.string().max(2000).nullable();
const slug = z
  .string()
  .min(1)
  .max(250)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const mediaPath = /^\/media\/(products|categories|import)\/[a-zA-Z0-9_-]{1,128}\.(webp|png|jpe?g)$/;
const photo = z.string().regex(mediaPath);
const number = z.number().int().nonnegative().nullable();
const productSchema = z.object({
  title: z.string().min(1).max(160),
  slug,
  brand: text,
  model: text,
  year: number,
  category_id: id.nullable(),
  images: z.array(photo).max(150),
  price: z.number().nonnegative().nullable(),
  price_on_request: z.boolean(),
  mileage_km: number,
  condition: z.string().min(1).max(80),
  status: z.enum(["draft", "available", "sold", "reserved"]),
  featured: z.boolean(),
  fuel_type: text,
  engine_cc: text,
  vehicle_type: text,
  transmission: text,
  stock_number: text,
  description: z.string().max(30000).nullable(),
  sort_order: z.number().int(),
});
const categorySchema = z.object({
  name: z.string().min(1).max(80),
  slug,
  description: text,
  sort_order: z.number().int(),
  image_url: photo.nullable(),
});
const settingsSchema = z
  .array(
    z
      .object({
        key: z.enum([
          "phone",
          "whatsapp",
          "address",
          "hours",
          "maps",
          "instagram",
          "tiktok",
          "facebook",
          "hero_title",
          "about",
          "story",
        ]),
        value: z.string().max(10000),
      })
      .refine(
        ({ key, value }) =>
          !value ||
          !["maps", "instagram", "tiktok", "facebook"].includes(key) ||
          /^https:\/\//i.test(value),
      ),
  )
  .min(1)
  .max(11);
const inquirySchema = z.object({
  id,
  status: z.enum(["new", "in_progress", "offer_sent", "confirmed", "closed"]),
  staff_notes: z.string().max(20000).nullable(),
});

function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
const reject = (status: number) => reply({ ok: false }, status);

// Workers may stream uploads without forwarding a Content-Length header.
async function readBounded(request: Request, max: number) {
  if (!request.body || Number(request.headers.get("content-length")) > max) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}
async function upload(request: Request, store: Store, folder: string) {
  const max = 12 * 1024 * 1024;
  const b = await readBounded(request, max);
  if (!b) return reject(413);
  const signature = (offset: number, ...expected: number[]) =>
    expected.every((byte, i) => b[offset + i] === byte);
  const ext = signature(0, 137, 80, 78, 71, 13, 10, 26, 10)
    ? "png"
    : signature(0, 82, 73, 70, 70) && signature(8, 87, 69, 66, 80)
      ? "webp"
      : null;
  if (!ext || request.headers.get("content-type") !== "image/" + ext) return reject(415);
  const key = folder + "/" + crypto.randomUUID() + "." + ext;
  await store.MEDIA.put(key, b, {
    httpMetadata: {
      contentType: "image/" + ext,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });
  return reply({ url: "/media/" + key });
}

// Only two normalized image variants are cacheable; arbitrary query strings cannot
// fragment the edge cache. Originals remain immutable and are never overwritten.
const previewKey = (key: string) => "preview/" + key.replaceAll("/", "-") + ".webp";
type EdgeCache = {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
};
function photoResponse(request: Request, response: Response, state: string) {
  const headers = new Headers(response.headers);
  headers.set("X-Showroom-Cache", state);
  if (request.headers.get("if-none-match") === headers.get("etag")) {
    headers.delete("Content-Length");
    return new Response(null, { status: 304, headers });
  }
  return new Response(request.method === "HEAD" ? null : response.body, {
    status: response.status,
    headers,
  });
}
export async function servePhoto(request: Request, path: string) {
  if (!mediaPath.test(path) || !["GET", "HEAD"].includes(request.method)) return reject(404);
  const url = new URL(request.url);
  const preview = url.searchParams.get("preview") === "640";
  url.search = preview ? "?preview=640" : "";
  const cacheKey = new Request(url.toString());
  const edge = (globalThis.caches as unknown as { default?: EdgeCache } | undefined)?.default;
  const hit = await edge?.match(cacheKey).catch(() => undefined);
  if (hit) return photoResponse(request, hit, "HIT");
  const store = await activeStore();
  const key = path.slice("/media/".length);
  const read = (k: string) =>
    request.method === "HEAD" ? store.MEDIA.head(k) : store.MEDIA.get(k);
  let obj = preview ? await read(previewKey(key)) : null;
  const derived = !!obj;
  if (!obj) obj = await read(key);
  if (!obj) return reject(404);
  const headers = new Headers({
    "Content-Type":
      derived || path.endsWith(".webp")
        ? "image/webp"
        : path.endsWith(".png")
          ? "image/png"
          : "image/jpeg",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control":
      preview && !derived ? "public, max-age=300" : "public, max-age=31536000, immutable",
    ETag: obj.httpEtag,
    "Content-Length": String(obj.size),
    "X-Showroom-Image": derived ? "preview-640" : "original",
  });
  const response = new Response("body" in obj ? (obj.body as ReadableStream) : null, { headers });
  // Cache full GET responses only. A missing preview uses the master briefly
  // and is not cached at the edge, so newly uploaded variants take effect.
  if (edge && request.method === "GET" && (!preview || derived)) {
    const write = edge.put(cacheKey, response.clone()).catch(() => {});
    const extended = request as Request & { waitUntil?: (task: Promise<unknown>) => void };
    if (extended.waitUntil) extended.waitUntil(write);
    else await write;
  }
  return photoResponse(request, response, "MISS");
}

// Only validated fields are used to construct column names. All values are bound.
async function saveItem(
  db: Store["DB"],
  table: "products" | "categories",
  fields: Record<string, string | number | null>,
  key?: string,
  version?: string,
) {
  const columns = Object.keys(fields);
  const values = Object.values(fields);
  const now = new Date().toISOString();
  const stmt = key
    ? db
        .prepare(
          `UPDATE ${table} SET ${columns.map((k) => k + "=?").join(",")} WHERE id=?${table === "products" ? " AND updated_at=?" : ""}`,
        )
        .bind(...values, key, ...(table === "products" ? [version!] : []))
    : db
        .prepare(
          `INSERT INTO ${table} (id,created_at,${columns.join(",")}) VALUES(?,?,${columns.map(() => "?").join(",")})`,
        )
        .bind(crypto.randomUUID(), now, ...values);
  const result = await stmt.run();
  return result.meta.changes === 1 ? reply({ ok: true }) : reject(409);
}

export async function staffOperation(
  request: Request,
  store: Store,
  operation: string,
  userId: string,
) {
  const role = await roleFor(store.DB, userId);
  if (operation === "access") return reply({ role });
  if (role !== "staff" && role !== "admin") return reject(403);
  if (operation === "workspace") return reply(await workspace(store.DB));
  if (operation.startsWith("preview/")) {
    const source = "/media/" + operation.slice("preview/".length);
    if (
      !mediaPath.test(source) ||
      (!source.startsWith("/media/products/") && !source.startsWith("/media/categories/"))
    )
      return reject(400);
    const key = source.slice(7);
    if (!(await store.MEDIA.head(key))) return reject(404);
    const variant = previewKey(key);
    if (await store.MEDIA.head(variant)) return reply({ ok: true });
    const bytes = await readBounded(request, 1024 * 1024);
    if (
      !bytes ||
      request.headers.get("Content-Type") !== "image/webp" ||
      new TextDecoder().decode(bytes.slice(0, 4)) !== "RIFF" ||
      new TextDecoder().decode(bytes.slice(8, 12)) !== "WEBP"
    )
      return reject(415);
    await store.MEDIA.put(variant, bytes, {
      httpMetadata: {
        contentType: "image/webp",
        cacheControl: "public, max-age=31536000, immutable",
      },
      onlyIf: { etagDoesNotMatch: "*" },
    });
    return reply({ ok: true });
  }
  if (operation === "upload/products" || operation === "upload/categories")
    return upload(request, store, operation.slice(7));
  const payload = await readBounded(request, 256 * 1024);
  if (!payload) return reject(413);
  const input = JSON.parse(new TextDecoder().decode(payload));
  const db = store.DB;
  switch (operation) {
    case "product": {
      const { key, version, values } = z
        .object({ key: id.optional(), version: z.string().optional(), values: productSchema })
        .refine((d) => !d.key || !!d.version)
        .parse(input);
      return saveItem(
        db,
        "products",
        {
          ...values,
          images: JSON.stringify(values.images),
          featured: Number(values.featured),
          price_on_request: Number(values.price_on_request),
          updated_at: new Date().toISOString(),
        },
        key,
        version,
      );
    }
    case "category": {
      const { key, values } = z.object({ key: id.optional(), values: categorySchema }).parse(input);
      return saveItem(db, "categories", values, key);
    }
    case "settings": {
      const rows = settingsSchema.parse(input);
      await db.batch(
        rows.map(({ key, value }) =>
          db
            .prepare(
              "INSERT INTO site_settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            )
            .bind(key, value),
        ),
      );
      return reply({ ok: true });
    }
    case "inquiry": {
      const data = inquirySchema.parse(input);
      const result = await db
        .prepare("UPDATE inquiries SET status=?,staff_notes=? WHERE id=?")
        .bind(data.status, data.staff_notes, data.id)
        .run();
      return result.meta.changes === 1 ? reply({ ok: true }) : reject(404);
    }
    default:
      return reject(404);
  }
}

export async function showroomApi(request: Request, path: string) {
  try {
    if (path.startsWith("/media/")) return await servePhoto(request, path);
    const store = await activeStore();
    if (request.method !== "POST") return reject(405);
    if (request.headers.get("Origin") !== new URL(request.url).origin) return reject(403);
    const operation = path.slice("/api/showroom/".length);
    if (["login", "signup", "session", "logout"].includes(operation)) {
      const payload = await readBounded(request, 4096);
      return payload
        ? await authentication(
            request,
            store.DB,
            operation,
            JSON.parse(new TextDecoder().decode(payload)),
          )
        : reject(413);
    }
    const account = await accountFor(request, store.DB);
    if (!account) return reject(401);
    if (operation === "access")
      return reply({ role: account.role, email: account.email, id: account.id });
    if (operation === "accounts" || operation === "approve") {
      if (account.role !== "admin") return reject(403);
      if (operation === "accounts")
        return reply(
          (
            await store.DB.prepare(
              "SELECT a.id,a.email,a.created_at FROM accounts a WHERE NOT EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=a.id) ORDER BY a.created_at",
            ).all()
          ).results,
        );
      const body = await readBounded(request, 4096);
      if (!body) return reject(413);
      const target = z
        .object({ id: z.string().uuid() })
        .parse(JSON.parse(new TextDecoder().decode(body)));
      await store.DB.prepare(
        "INSERT INTO user_roles(id,user_id,role) SELECT ?,id,'staff' FROM accounts WHERE id=? ON CONFLICT(user_id,role) DO NOTHING",
      )
        .bind(crypto.randomUUID(), target.id)
        .run();
      return reply({ ok: true });
    }
    return await staffOperation(request, store, operation, account.id);
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) return reject(400);
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed"))
      return reject(409);
    return reject(503);
  }
}
