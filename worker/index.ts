import type { Env } from "./env";
import { adminRoute } from "./admin";
import { createOrder, deliveryOptions, publicCatalog, publicContent } from "./public";
import { eligibleProducts } from "./products";
import { HttpError, isPreview, json, SECURITY } from "./util";

// Pages that are rendered in the browser only: /admin and product pages created after the last build.
const needsShell = (p: string) => p === "/admin" || p.startsWith("/admin/") || /^\/products\/[^/]+\/?$/.test(p);
const SHELL = "/spa/";

async function readStatic(env: Env, req: Request, url: URL): Promise<Response> {
  if (env.ASSETS) return env.ASSETS.fetch(req);
  // API-only deploys keep the built files in KV. Mirrors static assets: trailing slash, 404.html, content types.
  const kv = env.SITE!;
  const path = decodeURIComponent(url.pathname);
  const read = (k: string) => kv.getWithMetadata<{ ct?: string }>(k, { type: "arrayBuffer" });
  let key = path.endsWith("/") ? path + "index.html" : path, hit = await read(key), status = 200;
  if (!hit.value && !path.endsWith("/") && !/\.[a-z0-9]+$/i.test(path) && (await read(path + "/index.html")).value) return Response.redirect(url.origin + path + "/" + url.search, 307);
  if (!hit.value) { hit = await read("/404.html"); status = 404; key = "/404.html"; }
  if (!hit.value) return new Response("Not found", { status: 404 });
  const h = new Headers({ "Content-Type": hit.metadata?.ct || "application/octet-stream" });
  h.set("Cache-Control", key.startsWith("/assets/") ? "public, max-age=31536000, immutable" : key.startsWith("/images/") ? "public, max-age=86400" : "public, max-age=0, must-revalidate");
  return new Response(req.method === "HEAD" ? null : hit.value, { status, headers: h });
}

async function serveStatic(env: Env, req: Request, url: URL): Promise<Response> {
  let res = await readStatic(env, req, url);
  if (res.status === 404 && needsShell(url.pathname)) {
    const shell = await readStatic(env, new Request(new URL(SHELL, url), { method: "GET" }), new URL(SHELL, url));
    if (shell.status === 200) res = new Response(shell.body, { status: 200, headers: shell.headers });
  }
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
  if (url.pathname.startsWith("/admin")) { out.headers.set("Cache-Control", "no-store"); out.headers.set("X-Robots-Tag", "noindex, nofollow"); }
  return out;
}

// Built from the live catalog so products added in /admin are listed. Eligible products only.
async function sitemap(env: Env, url: URL): Promise<Response> {
  const pages = ["/", "/about", "/products", "/quality", "/faqs", "/contact", "/privacy", "/terms"];
  const slugs = (await eligibleProducts(env)).map((p) => `/products/${p.slug}`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    [...pages, ...slugs].map((p) => `  <url><loc>${url.origin}${p}</loc></url>`).join("\n") + "\n</urlset>\n";
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300", ...SECURITY } });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith("/api/")) {
        const p = url.pathname, m = req.method;
        if (p.startsWith("/api/admin/") || p === "/api/admin") return await adminRoute(env, req, url);
        if (m === "GET" && p === "/api/catalog") return await publicCatalog(env);
        if (m === "GET" && p === "/api/content") return await publicContent(env);
        if (m === "GET" && p === "/api/delivery") return await deliveryOptions(env, url.searchParams.get("region") ?? "");
        if (m === "POST" && p === "/api/orders") return await createOrder(env, req);
        if (m === "GET" && p === "/api/health") return json({ ok: true, products: (await eligibleProducts(env)).length });
        return json({ error: "Not found" }, 404);
      }
      if (url.pathname.startsWith("/media/") && (req.method === "GET" || req.method === "HEAD")) {
        const key = url.pathname.slice(7);
        if (!/^[a-z0-9-]+\.(jpg|png|webp|avif)$/.test(key)) return new Response("Not found", { status: 404 });
        const obj = await env.MEDIA.get(key);
        if (!obj) return new Response("Not found", { status: 404 });
        return new Response(req.method === "HEAD" ? null : obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType ?? "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable", ...SECURITY } });
      }
      if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
      if (url.pathname === "/sitemap.xml" && !isPreview(env)) return await sitemap(env, url);
      return await serveStatic(env, req, url);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: "Something went wrong. Please try again." }, 500);
    }
  },
};
