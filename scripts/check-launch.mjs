// npm run check:launch. Fails (exit 1) on: samples in production, no contact channel, no logo, or an ineligible product in dist/.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const fail = [];
const ok = [];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

if (!existsSync("dist") || !existsSync(".build/catalog-manifest.json")) { console.error("Run `npm run build` first."); process.exit(1); }
const manifest = JSON.parse(readFileSync(".build/catalog-manifest.json", "utf8"));

// Production mode only
(manifest.mode === "production" ? ok : fail).push(manifest.mode === "production" ? "production build" : "build is a PREVIEW build (samples may be present). Run `npm run build`");

// Contact channel (G2)
const out = await build({ stdin: { contents: `export { CONTACT } from "./src/content/site";`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
const { CONTACT } = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
const channels = Object.entries(CONTACT).filter(([k, v]) => v && k !== "facebook" || (k === "facebook" && v));
(channels.length ? ok : fail).push(channels.length ? `contact channels: ${channels.map(([k]) => k).join(", ")}` : "G2: no contact channel set in src/content/site.ts CONTACT");

// Logo (G1)
const logo = existsSync("public/images/brand/omnia-logo.png") && statSync("public/images/brand/omnia-logo.png").size > 2000;
(logo ? ok : fail).push(logo ? "logo present" : "G1: public/images/brand/omnia-logo.png missing");

// Ineligible content must not be anywhere in dist/
const files = walk("dist").filter((f) => /\.(html|js|css|json|xml|txt)$/.test(f));
const blob = files.map((f) => readFileSync(f, "utf8")).join("\n").toLowerCase();
const leaks = [];
for (const e of manifest.excluded) {
  for (const needle of [e.slug, e.id, e.name]) if (needle && needle.length >= 4 && blob.includes(needle.toLowerCase())) leaks.push(`${e.id} ("${needle}")`);
}
for (const banned of ["tirzepatide", "retatrutide", "nad+"]) if (blob.includes(banned)) leaks.push(`banned reference product term "${banned}"`);
(leaks.length ? fail : ok).push(leaks.length ? `ineligible content found in dist/: ${[...new Set(leaks)].join("; ")}` : `no ineligible products in dist/ (${manifest.excluded.length} excluded at build)`);

// Samples
const sample = /sample product [abc]/i.test(blob) || manifest.eligible.some((p) => /^sample-/.test(p.id));
(sample && manifest.mode === "production" ? fail : ok).push(sample && manifest.mode === "production" ? "samples present in a production build" : "no samples in production");

// The only forms are the order form on /checkout, the payment form on /payment, the order lookup on /track-order and the inquiry form on /contact. A form anywhere else is a launch blocker.
// The site must never be indexable: every page says noindex and robots.txt blocks all crawlers.
{
  const bad = files.filter((f) => f.endsWith(".html") && !/name="robots" content="noindex/.test(readFileSync(f, "utf8")));
  const robots = existsSync("dist/robots.txt") ? readFileSync("dist/robots.txt", "utf8") : "";
  if (bad.length || !/Disallow: \/\s*$/m.test(robots)) fail.push("site must not be indexable: " + (bad.length ? bad.join(", ") + " lack noindex" : "robots.txt must disallow everything"));
}
const forms = files.filter((f) => f.endsWith(".html") && /<form[\s>]/i.test(readFileSync(f, "utf8")) && !/(^|[\\/])dist[\\/](checkout|payment|track-order|contact)[\\/]index\.html$/.test(f));
(forms.length ? fail : ok).push(forms.length ? `form markup found outside the order, payment, tracking and contact pages in ${forms.join(", ")}` : "no form markup outside the checkout order form");

for (const m of ok) console.log("PASS ", m);
for (const m of fail) console.log("FAIL ", m);
process.exit(fail.length ? 1 : 0);
