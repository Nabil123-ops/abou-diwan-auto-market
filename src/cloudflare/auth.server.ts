import type { Store } from "./store.server";
import { roleFor } from "./store.server";
import { z } from "zod";

const cookieName = "__Host-showroom";
const lifetime = 8 * 3600;
const encode = new TextEncoder();
const hex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(
    new Uint8Array(
      bytes instanceof Uint8Array
        ? (bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer)
        : bytes,
    ),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
const unhex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (b) => parseInt(b, 16));
const random = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", encode.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  return hex(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: unhex(salt), iterations: 100000 },
      key,
      256,
    ),
  );
}
const hash = async (v: string) => hex(await crypto.subtle.digest("SHA-256", encode.encode(v)));
function compare(a: string, b: string) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}
const credentials = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .transform((x) => x.toLowerCase()),
  password: z.string().min(1).max(128),
});
const json = (data: unknown, status = 200, cookie?: string) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", ...(cookie ? { "Set-Cookie": cookie } : {}) },
  });
const cookie = (token: string, age: number) =>
  cookieName + "=" + token + "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=" + age;
const readToken = (r: Request) =>
  r.headers.get("cookie")?.match(/(?:^|;\s*)__Host-showroom=([a-f0-9]{64})(?:;|$)/)?.[1];
export async function accountFor(request: Request, db: Store["DB"]) {
  const token = readToken(request);
  if (!token) return null;
  const row = await db
    .prepare(
      "SELECT a.id,a.email FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>?",
    )
    .bind(await hash(token), Math.floor(Date.now() / 1000))
    .first<{ id: string; email: string }>();
  return row ? { ...row, role: await roleFor(db, row.id) } : null;
}
async function allowed(db: Store["DB"], key: string, limit: number) {
  const window = Math.floor(Date.now() / 900000);
  const result = await db
    .prepare(
      "INSERT INTO auth_limits(key,window,attempts) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN window=excluded.window THEN attempts+1 ELSE 1 END, window=excluded.window RETURNING attempts",
    )
    .bind(key, window)
    .first<number>("attempts");
  return result !== null && result <= limit;
}
export async function authentication(
  request: Request,
  db: Store["DB"],
  operation: string,
  payload: unknown,
) {
  if (operation === "session") return json({ account: await accountFor(request, db) });
  if (operation === "logout") {
    const token = readToken(request);
    if (token)
      await db
        .prepare("DELETE FROM sessions WHERE token_hash=?")
        .bind(await hash(token))
        .run();
    return json({ ok: true }, 200, cookie("", 0));
  }
  const { email, password } = credentials.parse(payload);
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  if (
    !(await allowed(db, "ip:" + (await hash(ip)), 20)) ||
    !(await allowed(db, "email:" + (await hash(email)), 10))
  )
    return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);
  if (operation === "signup") {
    if (password.length < 12) return json({ error: "Use at least 12 characters." }, 400);
    if (((await db.prepare("SELECT count(*) AS n FROM accounts").first<number>("n")) ?? 0) >= 200)
      return json({ error: "Contact the owner." }, 403);
    const salt = random(16);
    await db
      .prepare(
        "INSERT INTO accounts(id,email,salt,password_hash,created_at) VALUES(?,?,?,?,?) ON CONFLICT(email) DO NOTHING",
      )
      .bind(
        crypto.randomUUID(),
        email,
        salt,
        await hashPassword(password, salt),
        new Date().toISOString(),
      )
      .run();
    return json({ ok: true });
  }
  if (operation !== "login") return json({ ok: false }, 404);
  const account = await db
    .prepare("SELECT id,email,salt,password_hash FROM accounts WHERE email=?")
    .bind(email)
    .first<{ id: string; email: string; salt: string; password_hash: string }>();
  const candidate = await hashPassword(
    password,
    account?.salt ?? "00000000000000000000000000000000",
  );
  if (!account || !compare(candidate, account.password_hash))
    return json({ error: "Invalid email or password." }, 401);
  const token = random(32),
    now = Math.floor(Date.now() / 1000);
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE expires_at<=?").bind(now),
    db.prepare("DELETE FROM auth_limits WHERE window<?").bind(Math.floor(Date.now() / 900000) - 1),
    db
      .prepare("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)")
      .bind(await hash(token), account.id, now + lifetime),
    db.prepare("DELETE FROM auth_limits WHERE key=?").bind("email:" + (await hash(email))),
  ]);
  return json({ ok: true }, 200, cookie(token, lifetime));
}
