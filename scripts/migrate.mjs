import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { listingPhotos, listingImageUrl } from "../src/lib/listing-images.ts";
import { localTarget, remoteTarget, required } from "./storage.mjs";

const mode = process.argv[2];
if (!["--public", "--local", "--remote"].includes(mode) || process.argv.length !== 3)
  throw new Error("Specify --public, --local or --remote");
const preview = mode === "--public";
const url = required("SUPABASE_URL");
const session = preview ? undefined : process.env.SHOWROOM_SOURCE_ADMIN_TOKEN;
const key = required(preview || session ? "SUPABASE_PUBLISHABLE_KEY" : "SUPABASE_SERVICE_ROLE_KEY");
const source = createClient(url, key, {
  global: { headers: session ? { Authorization: "Bearer " + session } : {} },
  auth: { persistSession: false, autoRefreshToken: false },
});
const tables = [
  "categories",
  "products",
  "site_settings",
  ...(preview ? [] : ["user_roles", "inquiries"]),
];
const primary = (table) => (table === "site_settings" ? "key" : "id");
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const media = source.storage.from("media");
const directory = ".wrangler/showroom-" + mode.slice(2);
const target = mode === "--remote" ? remoteTarget() : localTarget(directory);
const { query } = target;
const copied = new Set();
const manifest = {};
async function copy(path, bytes, type) {
  if (!copied.has(path)) {
    await target.put(path, bytes, type);
    if (!bytes.equals(await target.get(path))) throw new Error("Object verification failed");
    copied.add(path);
  }
  return path;
}
async function readRows(table) {
  const rows = [];
  for (;;) {
    const { data, error, count } = await source
      .from(table)
      .select("*", { count: "exact" })
      .order(primary(table))
      .range(rows.length, rows.length + 199);
    if (error || count === null) throw new Error("Could not export " + table);
    rows.push(...data);
    if (rows.length === count) return rows;
    if (!data.length || rows.length > count) throw new Error("Source changed during export");
  }
}
async function listMedia(prefix = "") {
  const files = [];
  for (let offset = 0; ;) {
    const { data, error } = await media.list(prefix, {
      limit: 100,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error("Unable to enumerate source media");
    if (!data.length) break;
    for (const entry of data) {
      const path = (prefix ? prefix + "/" : "") + entry.name;
      if (!entry.id) files.push(...(await listMedia(path)));
      else files.push({ path, id: entry.id, updated: entry.updated_at });
    }
    offset += data.length;
  }
  return files;
}
async function snapshot() {
  const rows = {};
  for (const table of tables) rows[table] = await readRows(table);
  if (session && !rows.user_roles.some((row) => row.role === "admin"))
    throw new Error("No source administrator found");
  return { rows, files: preview ? [] : await listMedia() };
}

function extension(bytes) {
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return "jpeg";
  if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP")
    return "webp";
}
async function external(src, id) {
  // The optional cache is a local rehearsal aid for the same OLX thumbnail IDs.
  const cache = process.env.SHOWROOM_PHOTO_CACHE;
  if (cache && mode !== "--remote") {
    for (const ext of ["jpeg", "webp"]) {
      const cached = await readFile(cache + "/" + id + "." + ext).catch(() => null);
      if (cached && extension(cached)) return cached;
    }
  }
  for (const candidate of new Set([src, listingImageUrl(src), src.replace(/\.webp$/, ".jpeg")])) {
    const res = await fetch(candidate, {
      redirect: "error",
      signal: AbortSignal.timeout(30000),
    }).catch(() => null);
    if (!res?.ok) continue;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (extension(bytes)) return bytes;
  }
  throw new Error("Unavailable OLX photo " + id);
}
async function download(path) {
  const { data, error } = await media.download(path);
  if (error) throw new Error("Source media download failed");
  return Buffer.from(await data.arrayBuffer());
}
const referenced = new Set();
async function image(src) {
  if (manifest[src]) return "/media/" + manifest[src];
  const olx = src.match(
    /^https:\/\/images-prod\.olx-dubizzle\.com\/thumbnails\/(\d+)-800x600\.(jpeg|webp)$/,
  );
  let bytes;
  if (olx) bytes = await external(src, olx[1]);
  else if (/^\/showroom\/[\w-]+\.webp$/.test(src)) bytes = await readFile("public" + src);
  else {
    const parsed = new URL(src);
    const prefix = "/storage/v1/object/public/media/";
    const path = decodeURIComponent(parsed.pathname.slice(prefix.length));
    if (
      ![new URL(url).origin, new URL(required("VITE_SUPABASE_URL")).origin].includes(
        parsed.origin,
      ) ||
      !parsed.pathname.startsWith(prefix) ||
      !path ||
      path.split("/").some((x) => !x || x === ".." || x === ".")
    )
      throw new Error("Unknown photo origin or invalid source path");
    referenced.add(path);
    bytes = await download(path);
  }
  const ext = extension(bytes);
  if (!ext) throw new Error("Unsupported image format");
  manifest[src] = await copy("import/" + digest(bytes) + "." + ext, bytes, "image/" + ext);
  return "/media/" + manifest[src];
}
async function migratePhotos({ rows, files }) {
  for (const name of [
    ...(await readdir("public/showroom")).map((x) => "showroom/" + x),
    "favicon.png",
  ]) {
    const bytes = await readFile("public/" + name);
    manifest["/" + name] = await copy(
      "archive/static/" + digest(bytes),
      bytes,
      "image/" + extension(bytes),
    );
  }
  for (const row of rows.categories) if (row.image_url) row.image_url = await image(row.image_url);
  for (const row of rows.products) {
    const pictures = [];
    for (const src of listingPhotos(row.images)) pictures.push(await image(src));
    row.images = pictures;
  }
  for (const { path } of files) {
    if (referenced.has(path)) continue;
    const bytes = await download(path);
    manifest["media/" + path] = await copy(
      "archive/media/" + digest(bytes),
      bytes,
      "application/octet-stream",
    );
  }
  const metadata = Buffer.from(JSON.stringify(manifest));
  await copy("archive/manifest-" + digest(metadata) + ".json", metadata, "application/json");
  console.log(copied.size + " objects verified including private manifest");
}
async function writeRows(table, rows) {
  const pk = primary(table);
  const schema = (await query("PRAGMA table_info(" + table + ")")).map((x) => x.name);
  const expected = rows.map((row) => {
    if (Object.keys(row).length !== schema.length || schema.some((k) => !(k in row)))
      throw new Error("Schema mismatch in " + table);
    return Object.fromEntries(
      schema.map((k) => [
        k,
        ["images", "details"].includes(k)
          ? JSON.stringify(row[k])
          : typeof row[k] === "boolean"
            ? Number(row[k])
            : row[k],
      ]),
    );
  });
  const sql =
    "INSERT INTO " +
    table +
    " (" +
    schema.join(",") +
    ") VALUES (" +
    schema.map(() => "?").join(",") +
    ") ON CONFLICT(" +
    pk +
    ") DO NOTHING";
  for (const row of expected) await query(sql, Object.values(row));
  const actual = [];
  for (;;) {
    const page = await query(
      "SELECT * FROM " + table + " ORDER BY " + pk + " LIMIT 100 OFFSET " + actual.length,
    );
    actual.push(...page);
    if (page.length < 100) break;
  }
  if (!isDeepStrictEqual(actual, expected))
    throw new Error(
      "Verification failed for " + table + " — use a fresh database if the source changed",
    );
  console.log(table, actual.length, "rows verified");
}
async function run() {
  if (session) {
    const { data, error } = await source.auth.getUser(session);
    if (error || !data.user) throw new Error("Source session unavailable");
    const role = await source
      .from("user_roles")
      .select("id")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (role.error || !role.data) throw new Error("Source administrator role required");
  } else if (!preview) {
    const { error } = await source.auth.admin.listUsers({ page: 1, perPage: 1 });
    if (error) throw new Error("Verified source admin access required for a complete copy");
  }
  await target.check?.();
  const current = await query(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_cf%' ESCAPE '\\'",
  );
  if (
    current.length &&
    (!current.some((t) => t.name === "showroom_import") ||
      current.some(
        (t) =>
          ![
            "categories",
            "products",
            "site_settings",
            "user_roles",
            "inquiries",
            "showroom_import",
          ].includes(t.name),
      ))
  )
    throw new Error("Use a new dedicated D1 database");
  const state = "staging-" + digest(url + mode);
  await query(
    "CREATE TABLE IF NOT EXISTS showroom_import (name TEXT PRIMARY KEY NOT NULL,value TEXT NOT NULL)",
  );
  if (
    current.length &&
    !(await query("SELECT value FROM showroom_import WHERE name='state'")).length
  )
    throw new Error("Missing staging marker");
  await query(
    "INSERT INTO showroom_import(name,value) VALUES('state',?) ON CONFLICT(name) DO NOTHING",
    [state],
  );
  const marker = async () =>
    (await query("SELECT value FROM showroom_import WHERE name='state'"))[0]?.value;
  if ((await marker()) !== state && !(preview && (await marker()) === "public-preview"))
    throw new Error("Refusing to modify an active or unrelated database");
  const ddl = await readFile("cloudflare/schema.sql", "utf8");
  for (const statement of ddl.split(";")) if (statement.trim()) await query(statement);
  const data = await snapshot();
  const transformed = structuredClone(data);
  await migratePhotos(transformed);
  for (const table of tables) await writeRows(table, transformed.rows[table]);
  if ((await query("PRAGMA foreign_key_check")).length) throw new Error("Invalid references");
  if (!isDeepStrictEqual(data, await snapshot()))
    throw new Error(
      "Source changed during import. Keep using the original site and repeat the copy.",
    );
  const finalState = preview ? "public-preview" : "complete";
  await query("UPDATE showroom_import SET value=? WHERE name='state' AND value=?", [
    finalState,
    state,
  ]);
  if ((await marker()) !== finalState) throw new Error("Could not finalize import");
  console.log(mode, finalState);
}
try {
  await run();
} finally {
  await target.close();
}
