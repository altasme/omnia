import type { Env } from "./env";
import { isRegion, REGIONS } from "../src/data/regions";
import { isPurchasable } from "../src/lib/cart";
import { bad, json, nowIso, randomCode, readJson, throttle } from "./util";
import { eligibleProducts } from "./products";

export async function publicCatalog(env: Env) { return json({ products: await eligibleProducts(env) }, 200, { "Cache-Control": "no-cache" }); }

export const FAQ_KEY = "data:faqs";

export async function publicContent(env: Env) {
  const { results } = await env.DB.prepare("SELECT key, value FROM content").all<{ key: string; value: string }>();
  const text: Record<string, string> = {}, images: Record<string, string> = {};
  let faqs: unknown = null; // null = use the built-in answers
  for (const r of results) {
    if (r.key === FAQ_KEY) { try { faqs = JSON.parse(r.value); } catch { /* ignore a bad value */ } }
    else if (r.key.startsWith("img:")) images[r.key.slice(4)] = r.value;
    else text[r.key] = r.value;
  }
  return json({ text, images, faqs }, 200, { "Cache-Control": "no-cache" });
}

export async function deliveryOptions(env: Env, region: string) {
  if (!isRegion(region)) return bad("Choose a region.");
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.name, p.note, r.fee_centavos AS fee, r.eta FROM delivery_providers p JOIN delivery_rules r ON r.provider_id = p.id
     WHERE p.active = 1 AND r.active = 1 AND r.region = ? ORDER BY r.fee_centavos, p.sort, p.name`).bind(region).all<{ id: string; name: string; note: string | null; fee: number; eta: string | null }>();
  return json({ options: results.map((r) => ({ id: r.id, name: r.name, note: r.note, feeCentavos: r.fee, eta: r.eta })) });
}

const clean = (v: unknown, max: number, label: string, required = true) => {
  const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  if (required && !s) bad(`${label} is required.`, 422);
  if (s.length > max) bad(`${label} is too long.`, 422);
  return s;
};

export async function createOrder(env: Env, req: Request) {
  const b = await readJson(req, 20_000);
  if (b.hp) return json({ number: `OB-${randomCode(8)}`, total: 0 }); // honeypot: bots get a silent success
  if (!(await throttle(env, req, "order", 5, 3600))) bad("Too many orders from this connection. Please try again later.", 429);
  if (b.consent !== true) bad("Please confirm that you agree to the Privacy Policy.", 422);

  const name = clean(b.name, 100, "Name"); if (name.length < 2) bad("Enter your full name.", 422);
  const phone = clean(b.phone, 24, "Mobile number"); if (!/^\+?[0-9 ()-]{7,20}$/.test(phone)) bad("Enter a valid mobile number.", 422);
  const email = clean(b.email, 120, "Email", false); if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad("Enter a valid email address.", 422);
  const a = b.address ?? {};
  if (!isRegion(a.region)) bad("Choose your region.", 422);
  const address = { region: a.region as string, province: clean(a.province, 80, "Province"), city: clean(a.city, 80, "City or municipality"),
    barangay: clean(a.barangay, 80, "Barangay"), street: clean(a.street, 160, "Street, building and house number"), postal: clean(a.postal, 10, "Postal code", false) };
  const notes = clean(b.notes, 500, "Notes", false);

  // Price everything from the database. Nothing the browser sends about price is trusted.
  const reqItems = Array.isArray(b.items) ? b.items.slice(0, 30) : [];
  if (!reqItems.length) bad("Your cart is empty.", 422);
  const catalog = await eligibleProducts(env);
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const items: { id: string; name: string; qty: number; unitCentavos: number }[] = [];
  for (const it of reqItems) {
    const p = byId.get(String(it?.id)); const qty = Number(it?.qty);
    if (!p || !isPurchasable(p)) bad("An item in your cart is no longer available. Please review your cart.", 409);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) bad("Invalid quantity.", 422);
    if (items.some((i) => i.id === p!.id)) continue;
    items.push({ id: p!.id, name: p!.name, qty, unitCentavos: p!.priceCentavos as number });
  }
  const rule = await env.DB.prepare(
    `SELECT p.id, p.name, r.fee_centavos AS fee FROM delivery_providers p JOIN delivery_rules r ON r.provider_id = p.id
     WHERE p.id = ? AND p.active = 1 AND r.active = 1 AND r.region = ?`).bind(String(b.providerId ?? ""), address.region).first<{ id: string; name: string; fee: number }>();
  if (!rule) bad("That delivery option is not available for your region.", 422);

  const subtotal = items.reduce((s, i) => s + i.unitCentavos * i.qty, 0);
  const fee = rule!.fee, total = subtotal + fee, id = crypto.randomUUID(), now = nowIso();
  const day = now.slice(2, 10).replace(/-/g, "");
  for (let attempt = 0; attempt < 5; attempt++) {
    const number = `OB-${day}-${randomCode(4)}`;
    try {
      await env.DB.prepare(
        `INSERT INTO orders (id, number, status, created_at, updated_at, customer, address, items, subtotal, delivery_fee, total, provider_id, provider_name, notes, history)
         VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(id, number, now, now, JSON.stringify({ name, phone, email }), JSON.stringify(address), JSON.stringify(items), subtotal, fee, total, rule!.id, rule!.name, notes,
          JSON.stringify([{ at: now, status: "pending", by: "customer", note: "Order placed" }])).run();
      return json({ number, subtotalCentavos: subtotal, deliveryFeeCentavos: fee, totalCentavos: total }, 201);
    } catch (e) { if (!/UNIQUE/i.test(String(e))) throw e; }
  }
  return bad("Could not create your order. Please try again.", 500);
}
export { REGIONS };

// Order lookup for customers. Needs both the order number and the mobile number used on the order, is throttled, and
// answers with the same message for "no such order" and "wrong mobile number". Returns no address or contact details.
const digits = (v: unknown) => String(v ?? "").replace(/\D/g, "");
export async function findOrder(env: Env, numberRaw: unknown, phoneRaw: unknown, cols = "*") {
  const number = String(numberRaw ?? "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
  const phone = digits(phoneRaw);
  const row = number && phone.length >= 7 ? await env.DB.prepare(`SELECT ${cols}, customer FROM orders WHERE number = ?`).bind(number).first<any>() : null;
  const theirs = row ? digits(JSON.parse(row.customer).phone) : "";
  // Compare the last 9 digits so +63 917... and 0917... both match.
  if (!row || theirs.slice(-9) !== phone.slice(-9)) bad("We could not find an order with those details. Check the order number and mobile number.", 404);
  return row;
}
export async function trackOrder(env: Env, req: Request) {
  if (!(await throttle(env, req, "track", 10, 900))) bad("Too many attempts. Please try again in a few minutes.", 429);
  const b = await readJson(req, 2_000);
  const row = await findOrder(env, b.number, b.phone, "number, status, created_at, shipped_at, completed_at, tracking_number, courier, provider_name, total, payment_status, payment_method");
  const method = row.payment_method ? JSON.parse(row.payment_method) : null;
  return json({
    number: row.number, status: row.status, orderedAt: row.created_at, shippedAt: row.shipped_at, completedAt: row.completed_at,
    trackingNumber: row.tracking_number, courier: row.courier, deliveryBy: row.provider_name, totalCentavos: row.total,
    paymentStatus: row.payment_status, paymentMethod: method ? { kind: method.kind, name: method.name } : null,
  }, 200, { "Cache-Control": "no-store" });
}

// Contact page inquiry. First name and mobile number are required, email is optional. Recorded for the admin to follow up.
export async function createInquiry(env: Env, req: Request) {
  const b = await readJson(req, 4_000);
  if (b.hp) return json({ ok: true }, 201); // honeypot: bots get a silent success
  if (!(await throttle(env, req, "inquiry", 5, 3600))) bad("Too many inquiries from this connection. Please try again later.", 429);
  if (b.consent !== true) bad("Please confirm that you agree to the Privacy Policy.", 422);
  const firstName = clean(b.firstName, 60, "First name");
  const phone = clean(b.phone, 24, "Contact number"); if (!/^\+?[0-9 ()-]{7,20}$/.test(phone)) bad("Enter a valid contact number.", 422);
  const email = clean(b.email, 120, "Email", false); if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad("Enter a valid email address.", 422);
  const message = typeof b.message === "string" ? b.message.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim() : "";
  if (message.length > 1000) bad("Your message is too long (1000 characters at most).", 422);
  await env.DB.prepare("INSERT INTO inquiries (id, created_at, first_name, phone, email, message) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(crypto.randomUUID(), nowIso(), firstName, phone, email || null, message || null).run();
  return json({ ok: true }, 201);
}
