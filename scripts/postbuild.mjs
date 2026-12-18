// After vite-react-ssg: 404.html for Workers, sitemap.xml, robots.txt. Reads the build manifest written by the catalog plugin.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(".build/catalog-manifest.json", "utf8"));
const preview = manifest.mode === "preview";


if (existsSync("dist/404/index.html")) copyFileSync("dist/404/index.html", "dist/404.html");
else throw new Error("dist/404/index.html missing: the 404 route was not prerendered");

// Client-only app shell. The Worker serves it for /admin and for product pages created after this build, which can not be
// prerendered. It is the home page minus its content and SEO tags, mounted fresh in the browser (no hydration).
{
  const html = readFileSync("dist/index.html", "utf8");
  const start = html.indexOf('<div id="root"');
  const hash = html.indexOf("<script>window.__VITE_REACT_SSG_HASH__");
  if (start < 0 || hash < 0) throw new Error("could not build the app shell from dist/index.html");
  // On /admin, ask "am I signed in?" and fetch the admin code straight away, in parallel with the main app download,
  // instead of waiting for the app to start and only then asking.
  const adminChunk = readdirSync("dist/assets").find((f) => /^AdminApp-.*\.js$/.test(f));
  const adminBoot = adminChunk
    ? `<script>if(location.pathname.indexOf("/admin")===0){window.__omniaMe=fetch("/api/admin/me",{credentials:"same-origin",headers:{"X-Requested-With":"omnia-admin"}}).then(function(r){return r.json()}).catch(function(){return null});var l=document.createElement("link");l.rel="modulepreload";l.href="/assets/${adminChunk}";document.head.appendChild(l)}</script>`
    : "";
  const head = html.slice(0, start)
    .replace(/<title data-rh="true">[\s\S]*?<\/title>/g, "")
    .replace(/<script data-rh="true"[\s\S]*?<\/script>/g, "")
    .replace(/<(meta|link)[^>]*data-rh="true"[^>]*>/g, "")
    .replace("</head>", `<title>Omnia Bio Wellness</title><meta name="robots" content="noindex, nofollow">${adminBoot}</head>`);
  mkdirSync("dist/spa", { recursive: true });
  writeFileSync("dist/spa/index.html", `${head}<div id="root"></div>\n${html.slice(hash)}`);
}

writeFileSync("dist/robots.txt", "User-agent: *\nDisallow: /\n"); // the site is never to be indexed, in preview or production
console.log(`postbuild ok (${manifest.mode}, ${manifest.eligible.length} eligible product(s))`);
