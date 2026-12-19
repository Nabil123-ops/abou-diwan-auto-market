import { randomUUID } from "node:crypto";
import { Miniflare } from "miniflare";

export function required(key) {
  const value = process.env[key];
  if (!value) throw new Error("Missing " + key);
  return value;
}

// This adapter runs only on a loopback Miniflare instance, outside the site bundle.
export function localTarget(directory) {
  const secret = randomUUID();
  const mf = new Miniflare({
    modules: true,
    ip: "127.0.0.1",
    compatibilityDate: "2025-09-01",
    d1Databases: ["DB"],
    r2Buckets: ["MEDIA"],
    bindings: { SECRET: secret },
    d1Persist: directory + "/d1",
    r2Persist: directory + "/r2",
    script: `export default {async fetch(r,env){
    if (r.headers.get("Authorization")!==env.SECRET) return new Response(null,{status:403})
    if(r.method==="POST"){
      const {sql,params}=await r.json()
      const stmt=env.DB.prepare(sql)
      return Response.json((await (params.length?stmt.bind(...params):stmt).all()).results)
    }
    const key=new URL(r.url).pathname.slice(1)
    if(r.method==="PUT"){
      await env.MEDIA.put(key,await r.arrayBuffer(),{httpMetadata:{contentType:r.headers.get("Content-Type")}})
      return new Response(null,{status:204})
    }
    const object=await env.MEDIA.get(key)
    return object ? new Response(object.body) : new Response(null,{status:404})
  }}`,
  });
  const call = async (path, method, body, type) => {
    const res = await mf.dispatchFetch("http://localhost/" + path, {
      method,
      headers: { Authorization: secret, "Content-Type": type },
      body,
    });
    if (!res.ok) throw new Error("Local storage request failed (" + res.status + ")");
    return res;
  };
  return {
    query: async (sql, params = []) =>
      (await call("", "POST", JSON.stringify({ sql, params }), "application/json")).json(),
    put: (path, bytes, type) => call(path, "PUT", bytes, type),
    get: async (path) =>
      Buffer.from(
        await (await call(path, "GET", undefined, "application/octet-stream")).arrayBuffer(),
      ),
    close: () => mf.dispose(),
  };
}

export function remoteTarget() {
  const account = required("CLOUDFLARE_ACCOUNT_ID");
  const database = required("SHOWROOM_D1_ID");
  const token = required("CLOUDFLARE_API_TOKEN");
  if (!/^[0-9a-f]{32}$/i.test(account) || !/^\w{8}(-\w{4}){3}-\w{12}$/.test(database))
    throw new Error("Invalid Cloudflare IDs");
  const call = async (path, method = "GET", body, type) => {
    const res = await fetch("https://api.cloudflare.com/client/v4/accounts/" + account + path, {
      method,
      redirect: "error",
      headers: { Authorization: "Bearer " + token, ...(type ? { "Content-Type": type } : {}) },
      body,
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error("Cloudflare " + method + " failed (" + res.status + ")");
    return res;
  };
  const db = "/d1/database/" + database;
  const bucket = "/r2/buckets/abou-diwan-media";
  const object = (key) => bucket + "/objects/" + key.split("/").map(encodeURIComponent).join("/");
  return {
    async check() {
      const info = await (await call(db)).json();
      if (info.result?.name !== "abou-diwan-showroom") throw new Error("Unexpected D1 database");
      const access = await Promise.all(
        ["managed", "custom"].map(
          async (key) => (await (await call(bucket + "/domains/" + key)).json()).result,
        ),
      );
      if (
        access[0]?.enabled !== false ||
        !Array.isArray(access[1]?.domains) ||
        access[1].domains.some((domain) => domain.enabled)
      )
        throw new Error("Use a private R2 bucket");
    },
    async query(sql, params = []) {
      const result = await (
        await call(db + "/query", "POST", JSON.stringify({ sql, params }), "application/json")
      ).json();
      const row = result.result?.[0];
      if (!result.success || !row?.success) throw new Error("D1 query failed");
      return row.results;
    },
    async put(key, bytes, type) {
      const result = await call(object(key), "PUT", bytes, type);
      await result.arrayBuffer();
    },
    async get(key) {
      return Buffer.from(await (await call(object(key))).arrayBuffer());
    },
    async close() {},
  };
}
