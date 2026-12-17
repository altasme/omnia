// Prints SQL to stdout. Usage:
//   ADMIN_PASSWORD=... node scripts/seed-sql.mjs admin <username>   creates the admin user (must change the password at first sign in).
//   Without ADMIN_PASSWORD a random one-time password is generated and printed to stderr. Never commit a password.
//   node scripts/seed-sql.mjs preview               sample products and a sample delivery provider (preview only)
import { randomBytes, pbkdf2Sync } from "node:crypto";
import { build } from "esbuild";
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const [cmd, arg] = process.argv.slice(2);
if (cmd === "admin") {
  const username = (arg || "admin").toLowerCase();
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const password = process.env.ADMIN_PASSWORD || Array.from(randomBytes(18), (b) => alphabet[b % alphabet.length]).join("");
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(password, salt, 100000, 32, "sha256");
  const b64u = (b) => Buffer.from(b).toString("base64url");
  console.log(`INSERT INTO admin_users (username, salt, hash, must_change, role) VALUES (${q(username)}, ${q(b64u(salt))}, ${q(b64u(hash))}, 1, 'admin');`);
  if (!process.env.ADMIN_PASSWORD) console.error(`username: ${username}\npassword: ${password}\n(one-time: you are asked to change it at first sign in)`);
} else if (cmd === "preview") {
  const out = await build({ entryPoints: ["src/content/samples.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
  const { SAMPLES } = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
  const now = new Date().toISOString();
  for (const p of SAMPLES) console.log(`INSERT OR IGNORE INTO products (id, slug, data, created_at, updated_at) VALUES (${q(p.id)}, ${q(p.slug)}, ${q(JSON.stringify(p))}, ${q(now)}, ${q(now)});`);
  console.log(`INSERT OR IGNORE INTO delivery_providers (id, name, note, active, sort) VALUES ('sample-provider', 'Sample delivery (delete before launch)', 'Placeholder so the preview can take orders', 1, 0);`);
  for (const r of ["NCR","CAR","I","II","III","IV-A","IV-B","V","VI","VII","VIII","IX","X","XI","XII","XIII","BARMM"])
    console.log(`INSERT OR IGNORE INTO delivery_rules (provider_id, region, fee_centavos, eta, active) VALUES ('sample-provider', '${r}', ${r === "NCR" ? 10000 : 20000}, 'Sample estimate', 1);`);
} else { console.error("usage: admin <username> | preview"); process.exit(1); }
