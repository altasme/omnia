// After vite-react-ssg: 404.html for Workers, sitemap.xml, robots.txt. Reads the build manifest written by the catalog plugin.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(".build/catalog-manifest.json", "utf8"));
const preview = manifest.mode === "preview";
const site = (process.env.VITE_SITE_URL || "https://omniabio.altasme.com").replace(/\/$/, "");

if (existsSync("dist/404/index.html")) copyFileSync("dist/404/index.html", "dist/404.html");
else throw new Error("dist/404/index.html missing: the 404 route was not prerendered");

if (preview) {
  writeFileSync("dist/robots.txt", "User-agent: *\nDisallow: /\n");
} else {
  const paths = ["/", "/about", "/products", "/quality", "/faqs", "/contact", "/privacy", "/terms", ...manifest.eligible.map((p) => `/products/${p.slug}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemap.org/schemas/sitemap/0.9">\n`.replace("sitemap.org", "sitemaps.org") +
    paths.map((p) => `  <url><loc>${site}${p === "/" ? "/" : p}</loc></url>`).join("\n") + "\n</urlset>\n";
  writeFileSync("dist/sitemap.xml", xml);
  writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
}
console.log(`postbuild ok (${manifest.mode}, ${manifest.eligible.length} eligible product(s))`);
