import { toJSON } from "seroval";
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { Miniflare } from "miniflare";
import { localTarget } from "./storage.mjs";

// Promote only a disposable local copy. No remote bindings or credentials are used.
const dir = await mkdtemp(".wrangler/test-");
try {
  await cp(".wrangler/showroom-public", dir, { recursive: true });
  const t = localTarget(dir);
  let item, count;
  const staff = crypto.randomUUID();
  try {
    assert.equal(
      (await t.query("SELECT value FROM showroom_import WHERE name='state'"))[0].value,
      "public-preview",
    );
    await t.query("UPDATE showroom_import SET value='complete' WHERE name='state'");
    await t.query("INSERT INTO user_roles(id,user_id,role) VALUES(?,?,'admin')", [
      crypto.randomUUID(),
      staff,
    ]);
    item = (
      await t.query(
        "SELECT slug,images FROM products WHERE status='available' AND images!='[]' LIMIT 1",
      )
    )[0];
    const hidden = (
      await t.query("SELECT slug FROM products WHERE slug<>? LIMIT 1", [item.slug])
    )[0].slug;
    await t.query("UPDATE products SET status='draft',slug='test-private-draft' WHERE slug=?", [
      hidden,
    ]);
    count = (await t.query("SELECT count(*) AS n FROM products WHERE status!='draft'"))[0].n;
  } finally {
    await t.close();
  }
  const root = resolve(".output/server");
  const files = await readdir(root, { recursive: true });
  const mf = new Miniflare({
    modulesRoot: root,
    modules: ["index.mjs", ...files.filter((f) => f !== "index.mjs" && f.endsWith(".mjs"))].map(
      (path) => ({ path: resolve(root, path), type: "ESModule" }),
    ),
    compatibilityDate: "2026-06-01",
    compatibilityFlags: ["nodejs_compat"],
    d1Databases: ["DB"],
    r2Buckets: ["MEDIA"],
    d1Persist: dir + "/d1",
    r2Persist: dir + "/r2",
    bindings: { SHOWROOM_STORAGE: "d1" },
    outboundService: (r) => {
      if (new URL(r.url).pathname === "/auth/v1/user") {
        const id = r.headers.get("authorization") === "Bearer test-admin" ? staff : "test-guest";
        return Response.json({ id });
      }
      return new Response("offline", { status: 503 });
    },
  });
  try {
    const request = async (path, status = 200, method = "GET", headers = {}, body) => {
      const result = await mf.dispatchFetch("https://showroom.example" + path, {
        method,
        headers,
        body,
      });
      console.log(method, path.slice(0, 30), result.status);
      assert.equal(result.status, status);
      return result;
    };
    for (const page of [
      "/",
      "/inventory",
      "/inventory/" + item.slug,
      "/sitemap.xml",
      "/admin",
      "/contact",
      "/about",
      "/sell",
      "/repairs",
    ]) {
      const body = await (await request(page)).text();
      assert.ok(!body.includes("test-private-draft"));
      if (page === "/sitemap.xml") assert.equal(body.match(/\/inventory\//g)?.length, count);
      if (page.startsWith("/inventory")) assert.ok(body.includes("/media/import/"));
    }
    await request("/inventory/test-private-draft", 404);
    await request("/api/showroom/workspace", 401, "POST");
    await request("/media/archive/private.png", 404);
    const photo = JSON.parse(item.images)[0];
    const image = await request(photo);
    assert.ok((await image.arrayBuffer()).byteLength > 0);
    await request(photo, 200, "HEAD");
    await request(photo, 304, "GET", { "If-None-Match": image.headers.get("etag") });
    const auth = { Authorization: "Bearer test-admin" };
    const post = (op, data, status = 200) =>
      request(
        "/api/showroom/" + op,
        status,
        "POST",
        { ...auth, "Content-Type": "application/json" },
        JSON.stringify(data),
      );
    const workspace = async () => (await post("workspace", {})).json();
    await request("/api/showroom/workspace", 403, "POST", { Authorization: "Bearer test-guest" });
    const draft = (await workspace()).products.find((p) => p.slug === "test-private-draft");
    assert.ok(draft);
    const webp = await readFile("public/showroom/sport.webp");
    const uploaded = await (
      await request(
        "/api/showroom/upload/products",
        200,
        "POST",
        { ...auth, "Content-Type": "image/webp" },
        webp,
      )
    ).json();
    assert.ok(webp.equals(Buffer.from(await (await request(uploaded.url)).arrayBuffer())));
    const edit = {
      key: draft.id,
      version: draft.updated_at,
      values: { ...draft, title: "Test bike", images: [uploaded.url] },
    };
    await post("product", edit);
    await post("product", edit, 409);
    await post("category", {
      values: {
        name: "Sample",
        slug: "test-sample",
        sort_order: 1,
        description: null,
        image_url: uploaded.url,
      },
    });
    await post("settings", [{ key: "hours", value: "Test hours" }]);
    const resolver = await readFile(
      resolve(
        root,
        files.find((f) => f.startsWith("__23tanstack-start-server-fn-resolver")),
      ),
      "utf8",
    );
    const id = resolver.match(/"([0-9a-f]+)":\s*\{\s*functionName: "submitInquiry/)[1];
    const response = await request(
      "/_serverFn/" + id,
      200,
      "POST",
      {
        "x-tsr-serverFn": "true",
        "Content-Type": "application/json",
        Origin: "https://showroom.example",
        "Sec-Fetch-Site": "same-origin",
      },
      JSON.stringify(
        toJSON({ data: { kind: "contact", name: "Test contact", phone: "00000000" } }),
      ),
    );
    await response.text();
    const first = (await workspace()).inquiries[0];
    assert.equal(first.name, "Test contact");
    await post("inquiry", { id: first.id, status: "closed", staff_notes: "Handled" });
    const result = await workspace();
    assert.equal(result.inquiries[0].staff_notes, "Handled");
    assert.equal(result.settings.hours, "Test hours");
    assert.equal(result.categories.find((c) => c.slug === "test-sample").image_url, uploaded.url);
    assert.equal(result.products.find((p) => p.id === draft.id).images[0], uploaded.url);
  } finally {
    await mf.dispose();
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
