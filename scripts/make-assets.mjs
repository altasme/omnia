// One-off asset derivation from client-supplied logo and banner. Run: node scripts/make-assets.mjs
import sharp from "sharp";
const logo = "public/images/brand/omnia-logo.png";
await sharp(logo).resize(512, 512).webp({ quality: 92 }).toFile("public/images/brand/omnia-logo.webp");
await sharp(logo).resize(32, 32).png().toFile("public/favicon-32.png");
await sharp(logo).resize(180, 180).flatten({ background: "#ffffff" }).png().toFile("public/apple-touch-icon.png");
await sharp(logo).resize(192, 192).png().toFile("public/icon-192.png");
const mark = await sharp(logo).resize(360, 360).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#F0F5EC" } })
  .composite([{ input: mark, gravity: "center" }])
  .png().toFile("public/og-default.png");
const src = "public/images/banners/molecules-source.webp";
await sharp(src).webp({ quality: 90 }).toFile("public/images/banners/molecules.webp");
await sharp(src).avif({ quality: 70 }).toFile("public/images/banners/molecules.avif");
console.log("ok");
