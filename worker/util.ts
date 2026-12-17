import type { Env } from "./env";

export const SECURITY: Record<string, string> = {
  "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY", "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
export const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...SECURITY, ...extra } });
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export const bad = (message: string, status = 400): never => { throw new HttpError(status, message); };
export const nowIso = () => new Date().toISOString();
export const isPreview = (env: Env) => env.ENV_MODE === "preview";

export async function readJson<T = any>(req: Request, max = 64_000): Promise<T> {
  const text = await req.text();
  if (text.length > max) bad("Request too large", 413);
  try { return JSON.parse(text) as T; } catch { return bad("Invalid JSON"); }
}

const enc = new TextEncoder();
export const b64u = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
export function safeEqual(a: Uint8Array | string, b: Uint8Array | string) {
  const x = typeof a === "string" ? enc.encode(a) : a, y = typeof b === "string" ? enc.encode(b) : b;
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}
export async function hmac(secret: string, data: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
}
export async function sha256(s: string) { return b64u(await crypto.subtle.digest("SHA-256", enc.encode(s))); }
export async function pbkdf2(password: string, salt: Uint8Array) {
  const k = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100_000 }, k, 256));
}
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const randomCode = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ALPHA[b % ALPHA.length]).join("");

// Sliding window throttle in D1. The bucket holds a salted hash, never a raw address.
export async function throttle(env: Env, req: Request, name: string, limit: number, windowSec: number): Promise<boolean> {
  const ip = req.headers.get("CF-Connecting-IP") ?? "unknown";
  const bucket = `${name}:${(await sha256(ip + env.SESSION_SECRET)).slice(0, 22)}`;
  const since = Math.floor(Date.now() / 1000) - windowSec;
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM throttle WHERE bucket = ? AND ts > ?").bind(bucket, since).first<{ n: number }>();
  if ((row?.n ?? 0) >= limit) return false;
  await env.DB.batch([
    env.DB.prepare("INSERT INTO throttle (bucket, ts) VALUES (?, ?)").bind(bucket, Math.floor(Date.now() / 1000)),
    env.DB.prepare("DELETE FROM throttle WHERE ts < ?").bind(Math.floor(Date.now() / 1000) - 86_400),
  ]);
  return true;
}
