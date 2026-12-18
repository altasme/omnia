import type { Env } from "./env";
import { b64u, bad, hmac, pbkdf2, safeEqual, unb64u, throttle } from "./util";

export type Admin = { username: string; role: string; mustChange: boolean };
const COOKIE = "omnia_admin";
const TTL = 12 * 3600;

type Row = { username: string; salt: string; hash: string; must_change: number; role: string };

async function token(env: Env, row: Row) {
  const body = b64u(new TextEncoder().encode(JSON.stringify({ u: row.username, exp: Math.floor(Date.now() / 1000) + TTL, v: row.hash.slice(0, 10) })));
  return `${body}.${await hmac(env.SESSION_SECRET, body)}`;
}
export const sessionCookie = (t: string) => `${COOKIE}=${t}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${TTL}`;
export const clearCookie = () => `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;

export async function login(env: Env, req: Request, username: string, password: string) {
  if (!(await throttle(env, req, "login", 8, 900))) bad("Too many attempts. Try again in 15 minutes.", 429);
  const row = await env.DB.prepare("SELECT * FROM admin_users WHERE username = ?").bind(String(username).toLowerCase()).first<Row>();
  // Always run the hash so timing does not reveal whether a username exists.
  const salt = row ? unb64u(row.salt) : new Uint8Array(16);
  const derived = await pbkdf2(String(password), salt);
  if (!row || !safeEqual(derived, unb64u(row.hash))) return bad("Incorrect username or password.", 401);
  return { cookie: sessionCookie(await token(env, row)), admin: { username: row.username, role: row.role, mustChange: !!row.must_change } as Admin };
}

// The admin row is checked on every request. Keep it for a few seconds per isolate so a screen that makes several calls
// pays for one database round trip, not one per call. The key includes the password fingerprint from the token, so a new
// password (new token) always reads fresh, and the cache is emptied on a password change.
const seen = new Map<string, { row: Row; exp: number }>();
const SEEN_MS = 15_000;

export async function currentAdmin(env: Env, req: Request): Promise<Admin | null> {
  if (!env.SESSION_SECRET) return null;
  const m = /(?:^|;\s*)omnia_admin=([^;]+)/.exec(req.headers.get("Cookie") ?? "");
  if (!m) return null;
  const [body, sig] = m[1].split(".");
  if (!body || !sig || !safeEqual(sig, await hmac(env.SESSION_SECRET, body))) return null;
  let p: { u: string; exp: number; v: string };
  try { p = JSON.parse(new TextDecoder().decode(unb64u(body))); } catch { return null; }
  if (!p.exp || p.exp < Date.now() / 1000) return null;
  const key = `${p.u}:${p.v}`, hit = seen.get(key);
  let row: Row | null | undefined = hit && hit.exp > Date.now() ? hit.row : undefined;
  if (!row) {
    row = await env.DB.prepare("SELECT * FROM admin_users WHERE username = ?").bind(p.u).first<Row>();
    if (!row || row.hash.slice(0, 10) !== p.v) { seen.delete(key); return null; } // a password change ends old sessions
    if (seen.size > 50) seen.clear();
    seen.set(key, { row, exp: Date.now() + SEEN_MS });
  }
  return { username: row.username, role: row.role, mustChange: !!row.must_change };
}

export async function changePassword(env: Env, admin: Admin, current: string, next: string) {
  const row = await env.DB.prepare("SELECT * FROM admin_users WHERE username = ?").bind(admin.username).first<Row>();
  if (!row || !safeEqual(await pbkdf2(String(current), unb64u(row.salt)), unb64u(row.hash))) bad("Current password is incorrect.", 401);
  if (typeof next !== "string" || next.length < 12) bad("Use at least 12 characters.");
  if (next === current) bad("Choose a different password.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = b64u(await pbkdf2(next, salt));
  await env.DB.prepare("UPDATE admin_users SET salt = ?, hash = ?, must_change = 0 WHERE username = ?").bind(b64u(salt), hash, admin.username).run();
  seen.clear();
  const fresh: Row = { ...(row as Row), hash, salt: b64u(salt) };
  return sessionCookie(await token(env, fresh));
}
