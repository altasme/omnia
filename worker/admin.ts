import type { Env } from "./env";
import { isRegion } from "../src/data/regions";
import { isEditablePath } from "../src/lib/contentPaths";
import { changePassword, clearCookie, currentAdmin, login, type Admin } from "./auth";
import { allProducts, liveStatus, parseProduct, rowToProduct } from "./products";
import { bad, json, nowIso, readJson } from "./util";
import { FAQ_KEY } from "./public";
import { FAQS } from "../src/content/site";
import { adminMethods, adminReceipt } from "./payments";

const SLOTS = ["hero.photo", "hero.photoMobile", "cta.background", "header.art", "brand.logo"];
const FLOW = ["pending", "processing", "shipped", "completed", "cancelled"] as const;

export async function adminRoute(env: Env, req: Request, url: URL): Promise<Response> {
  if (!env.SESSION_SECRET) return json({ error: "Admin is not configured." }, 503);
  const path = url.pathname.replace(/^\/api\/admin/, "") || "/";
  const method = req.method;

  if (method !== "GET" && method !== "HEAD") {
    if (req.headers.get("X-Requested-With") !== "omnia-admin") return json({ error: "Forbidden" }, 403);
    const origin = req.headers.get("Origin");
    if (origin && new URL(origin).host !== url.host) return json({ error: "Forbidden" }, 403);
  }
  if (path === "/login" && method === "POST") {
    const b = await readJson(req, 2000);
    const { cookie, admin } = await login(env, req, b.username, b.password);
    return json({ admin, preview: env.ENV_MODE === "preview" }, 200, { "Set-Cookie": cookie });
  }
  if (path === "/logout" && method === "POST") return json({ ok: true }, 200, { "Set-Cookie": clearCookie() });

  const admin = await currentAdmin(env, req);
  if (!admin && path === "/me") return json({ admin: null });
  if (!admin) return json({ error: "Please sign in." }, 401);
  if (path === "/me") return json({ admin, preview: env.ENV_MODE === "preview" });
  if (path === "/password" && method === "POST") {
    const b = await readJson(req, 2000);
    return json({ ok: true }, 200, { "Set-Cookie": await changePassword(env, admin, b.current, b.next) });
  }
  if (admin.mustChange) return json({ error: "Set a new password first.", code: "must_change" }, 403);

  const seg = path.split("/").filter(Boolean);
  switch (seg[0]) {
    case "stats": return stats(env);
    case "dashboard": return dashboard(env);
    case "payments": return adminMethods(env, req, seg[1]);
    case "orders": return orders(env, req, url, seg, admin);
    case "inquiries": return inquiries(env, req, url, seg, admin);
    case "products": return products(env, req, seg);
    case "delivery": return delivery(env, req, seg);
    case "faqs": return faqs(env, req);
    case "content": return content(env, req, seg);
    case "media": return media(env, req, seg);
  }
  return json({ error: "Not found" }, 404);
}

// One round trip to the database for the counts the sidebar and dashboard show.
async function stats(env: Env) {
  const [byStatus, inq, prods] = await env.DB.batch([
    env.DB.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status"),
    env.DB.prepare("SELECT COUNT(*) AS n FROM inquiries WHERE status = 'new'"),
    env.DB.prepare("SELECT id, data FROM products"),
  ]);
  const counts: Record<string, number> = { pending: 0, processing: 0, shipped: 0, completed: 0, cancelled: 0 };
  for (const r of byStatus.results as { status: string; n: number }[]) counts[r.status] = r.n;
  const list = (prods.results as { id: string; data: string }[]).map(rowToProduct);
  const live = list.filter((p) => liveStatus(env, p).live).length;
  return json({ orders: counts, products: { total: list.length, live }, inquiries: { new: (inq.results[0] as { n: number })?.n ?? 0 } });
}

// Everything else the dashboard shows, again in one round trip: the latest orders and the setup checklist.
async function dashboard(env: Env) {
  const [recent, delivery, pay, channel] = await env.DB.batch([
    env.DB.prepare("SELECT id, number, status, created_at, customer, total FROM orders ORDER BY created_at DESC LIMIT 6"),
    env.DB.prepare("SELECT COUNT(*) AS n FROM delivery_providers p JOIN delivery_rules r ON r.provider_id = p.id WHERE p.active = 1 AND r.active = 1"),
    env.DB.prepare("SELECT COUNT(*) AS n FROM payment_methods WHERE active = 1"),
    env.DB.prepare("SELECT COUNT(*) AS n FROM content WHERE key LIKE 'CONTACT.%' AND TRIM(value) <> ''"),
  ]);
  const n = (r: { results: unknown[] }) => (r.results[0] as { n: number })?.n ?? 0;
  return json({
    recent: (recent.results as OrderRow[]).map((r) => ({ id: r.id, number: r.number, status: r.status, createdAt: r.created_at, customer: { name: JSON.parse(r.customer).name }, totalCentavos: r.total })),
    setup: { delivery: n(delivery) > 0, payments: n(pay) > 0, channel: n(channel) > 0 },
  });
}

// ---------- inquiries ----------
const INQ = ["new", "contacted", "closed"] as const;
const inquiryOut = (r: Record<string, any>) => ({ id: r.id, createdAt: r.created_at, firstName: r.first_name, phone: r.phone, email: r.email ?? "", message: r.message ?? "", status: r.status, note: r.note ?? "", handledAt: r.handled_at, handledBy: r.handled_by });
async function inquiries(env: Env, req: Request, url: URL, seg: string[], admin: Admin) {
  const id = seg[1];
  if (!id && req.method === "GET") {
    const status = url.searchParams.get("status") ?? "";
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 60);
    const where: string[] = [], args: string[] = [];
    if ((INQ as readonly string[]).includes(status)) { where.push("status = ?"); args.push(status); }
    if (q) { where.push("(LOWER(first_name) LIKE ? OR phone LIKE ? OR LOWER(COALESCE(email, '')) LIKE ? OR LOWER(COALESCE(message, '')) LIKE ?)"); args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`); }
    const { results } = await env.DB.prepare(`SELECT * FROM inquiries ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 300`).bind(...args).all();
    return json({ inquiries: results.map(inquiryOut) });
  }
  if (!id) return json({ error: "Not found" }, 404);
  if (req.method === "PATCH") {
    const b = await readJson(req, 4_000);
    const row = await env.DB.prepare("SELECT * FROM inquiries WHERE id = ?").bind(id).first<Record<string, any>>();
    if (!row) return json({ error: "Inquiry not found." }, 404);
    const status = b.status === undefined ? row.status : String(b.status);
    if (!(INQ as readonly string[]).includes(status)) bad("Unknown status.", 422);
    const note = b.note === undefined ? (row.note ?? "") : String(b.note).slice(0, 1000);
    const changed = status !== row.status;
    await env.DB.prepare("UPDATE inquiries SET status = ?, note = ?, handled_at = ?, handled_by = ? WHERE id = ?")
      .bind(status, note || null, changed ? (status === "new" ? null : nowIso()) : row.handled_at, changed ? (status === "new" ? null : admin.username) : row.handled_by, id).run();
    return json({ inquiry: inquiryOut((await env.DB.prepare("SELECT * FROM inquiries WHERE id = ?").bind(id).first())!) });
  }
  if (req.method === "DELETE") { await env.DB.prepare("DELETE FROM inquiries WHERE id = ?").bind(id).run(); return json({ ok: true }); }
  return json({ error: "Not found" }, 404);
}

// ---------- orders ----------
type OrderRow = Record<string, any>;
const orderOut = (r: OrderRow) => {
  const m = r.payment_method ? JSON.parse(r.payment_method) : null;
  return {
    id: r.id, number: r.number, status: r.status, createdAt: r.created_at, updatedAt: r.updated_at,
    customer: JSON.parse(r.customer), address: JSON.parse(r.address), items: JSON.parse(r.items),
    subtotalCentavos: r.subtotal, deliveryFeeCentavos: r.delivery_fee, totalCentavos: r.total,
    providerName: r.provider_name, notes: r.notes, trackingNumber: r.tracking_number, courier: r.courier,
    shippedAt: r.shipped_at, completedAt: r.completed_at, history: JSON.parse(r.history),
    payment: { status: r.payment_status, method: m ? { kind: m.kind, name: m.name } : null, hasReceipt: !!r.receipt_key, submittedAt: r.payment_submitted_at, confirmedAt: r.confirmed_at, confirmedBy: r.confirmed_by },
  };
};
// The list only needs a few columns, so it does not load or parse items, history or addresses in full.
const listOut = (r: OrderRow) => ({
  id: r.id, number: r.number, status: r.status, createdAt: r.created_at, customer: { name: JSON.parse(r.customer).name }, address: { region: JSON.parse(r.address).region },
  totalCentavos: r.total, payment: { status: r.payment_status, method: r.payment_method ? { kind: JSON.parse(r.payment_method).kind, name: JSON.parse(r.payment_method).name } : null },
});

async function orders(env: Env, req: Request, url: URL, seg: string[], admin: Admin) {
  if (!seg[1]) {
    const status = url.searchParams.get("status"), q = (url.searchParams.get("q") ?? "").trim().slice(0, 60);
    const where: string[] = [], args: unknown[] = [];
    if (status && (FLOW as readonly string[]).includes(status)) { where.push("status = ?"); args.push(status); }
    if (q) { where.push("(number LIKE ? OR customer LIKE ? OR tracking_number LIKE ?)"); args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    const { results } = await env.DB.prepare(`SELECT id, number, status, created_at, customer, address, total, payment_status, payment_method FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 150`).bind(...args).all<OrderRow>();
    return json({ orders: results.map(listOut) });
  }
  if (seg[2] === "receipt" && req.method === "GET") return adminReceipt(env, seg[1]);
  const row = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(seg[1]).first<OrderRow>();
  if (!row) return json({ error: "Order not found" }, 404);
  if (req.method === "GET") return json({ order: orderOut(row) });
  if (req.method === "DELETE") {
    // Permanent. The receipt image goes too. Cancel the order instead to keep a record.
    if (row.receipt_key) await env.MEDIA.delete(row.receipt_key);
    await env.DB.prepare("DELETE FROM orders WHERE id = ?").bind(row.id).run();
    return json({ ok: true });
  }
  if (req.method !== "PATCH") return json({ error: "Method not allowed" }, 405);

  const b = await readJson(req, 4000);
  const from = row.status as string;
  const to = typeof b.status === "string" ? b.status : from;
  const tracking = typeof b.trackingNumber === "string" ? b.trackingNumber.trim() : row.tracking_number ?? "";
  const courier = typeof b.courier === "string" ? b.courier.trim().slice(0, 60) : row.courier ?? row.provider_name ?? "";
  if (tracking && !/^[A-Za-z0-9][A-Za-z0-9 \-_/]{2,58}$/.test(tracking)) bad("Tracking number may use letters, numbers, spaces and hyphens (3 to 60 characters).", 422);
  const history = JSON.parse(row.history) as unknown[];
  const now = nowIso();
  let shippedAt = row.shipped_at, completedAt = row.completed_at, payStatus = row.payment_status, confirmedAt = row.confirmed_at, confirmedBy = row.confirmed_by;

  if (to !== from) {
    const ok = (from === "pending" && to === "processing") || (from === "processing" && to === "shipped") || (from === "shipped" && to === "completed") || (to === "cancelled" && (from === "pending" || from === "processing" || from === "shipped"));
    if (!ok) bad("Orders move forward one stage at a time: Confirm, Processing, Shipped out, Completed. A completed or cancelled order cannot be cancelled.", 409);
    if (to === "processing") {
      // Confirming an order. Online payments need the customer's receipt first, unless the admin says payment was arranged another way.
      if (row.payment_status !== "submitted" && b.withoutPayment !== true) bad("The customer has not submitted a payment yet. Confirm without a payment only if you have arranged it another way.", 422);
      payStatus = "confirmed"; confirmedAt = now; confirmedBy = admin.username;
      history.push({ at: now, status: to, by: admin.username, note: row.payment_status === "submitted" ? "Order confirmed, payment verified" : "Order confirmed without a submitted payment" });
    } else if (to === "cancelled") {
      const reason = typeof b.reason === "string" ? b.reason.trim().slice(0, 200) : "";
      if (!reason) bad("Add a short reason for cancelling this order.", 422);
      history.push({ at: now, status: to, by: admin.username, note: `Order cancelled: ${reason}` });
    } else {
      if (to === "shipped") { if (!tracking) bad("A tracking number is required to mark an order as shipped out.", 422); shippedAt = now; }
      if (to === "completed") completedAt = now;
      history.push({ at: now, status: to, by: admin.username, note: to === "shipped" ? `Tracking ${tracking}${courier ? ` (${courier})` : ""}` : "Order completed" });
    }
  } else if (tracking !== (row.tracking_number ?? "") && (from === "shipped" || from === "completed")) {
    if (!tracking) bad("A shipped order must keep its tracking number.", 422);
    history.push({ at: now, status: from, by: admin.username, note: `Tracking updated to ${tracking}` });
  } else if ((from === "pending" || from === "processing") && b.trackingNumber) bad("Mark the order as shipped out to save a tracking number.", 422);
  await env.DB.prepare("UPDATE orders SET status = ?, tracking_number = ?, courier = ?, shipped_at = ?, completed_at = ?, payment_status = ?, confirmed_at = ?, confirmed_by = ?, updated_at = ?, history = ? WHERE id = ?")
    .bind(to, tracking || null, courier || null, shippedAt ?? null, completedAt ?? null, payStatus, confirmedAt ?? null, confirmedBy ?? null, now, JSON.stringify(history), row.id).run();
  return json({ order: orderOut((await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(row.id).first<OrderRow>())!) });
}

// ---------- products ----------
async function products(env: Env, req: Request, seg: string[]) {
  const out = (p: ReturnType<typeof rowToProduct>) => ({ ...p, ...liveStatus(env, p) });
  if (!seg[1]) {
    if (req.method === "GET") return json({ products: (await allProducts(env)).map(out) });
    if (req.method === "POST") {
      const id = crypto.randomUUID(), p = parseProduct(env, await readJson(req, 60_000), id), now = nowIso();
      try { await env.DB.prepare("INSERT INTO products (id, slug, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").bind(id, p.slug, JSON.stringify(p), now, now).run(); }
      catch (e) { if (/UNIQUE/i.test(String(e))) bad("Another product already uses that slug.", 409); throw e; }
      return json({ product: out(p) }, 201);
    }
  } else {
    const row = await env.DB.prepare("SELECT id, data FROM products WHERE id = ?").bind(seg[1]).first<{ id: string; data: string }>();
    if (!row) return json({ error: "Product not found" }, 404);
    if (req.method === "GET") return json({ product: out(rowToProduct(row)) });
    if (req.method === "PUT") {
      const p = parseProduct(env, await readJson(req, 60_000), row.id);
      try { await env.DB.prepare("UPDATE products SET slug = ?, data = ?, updated_at = ? WHERE id = ?").bind(p.slug, JSON.stringify(p), nowIso(), row.id).run(); }
      catch (e) { if (/UNIQUE/i.test(String(e))) bad("Another product already uses that slug.", 409); throw e; }
      return json({ product: out(p) });
    }
    if (req.method === "DELETE") { await env.DB.prepare("DELETE FROM products WHERE id = ?").bind(row.id).run(); return json({ ok: true }); }
  }
  return json({ error: "Method not allowed" }, 405);
}

// ---------- delivery ----------
async function delivery(env: Env, req: Request, seg: string[]) {
  if (!seg[1]) {
    if (req.method === "GET") {
      const providers = (await env.DB.prepare("SELECT * FROM delivery_providers ORDER BY sort, name").all<OrderRow>()).results;
      const rules = (await env.DB.prepare("SELECT * FROM delivery_rules").all<OrderRow>()).results;
      return json({ providers: providers.map((p) => ({ id: p.id, name: p.name, note: p.note ?? "", active: !!p.active,
        rules: rules.filter((r) => r.provider_id === p.id).map((r) => ({ region: r.region, feeCentavos: r.fee_centavos, eta: r.eta ?? "", active: !!r.active })) })) });
    }
    if (req.method === "POST") {
      const b = await readJson(req, 2000); const name = String(b.name ?? "").trim();
      if (!name || name.length > 80) bad("Enter a provider name.", 422);
      const id = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO delivery_providers (id, name, note, active, sort) VALUES (?, ?, ?, 1, 0)").bind(id, name, String(b.note ?? "").slice(0, 200)).run();
      return json({ id }, 201);
    }
  } else {
    const id = seg[1];
    const exists = await env.DB.prepare("SELECT id FROM delivery_providers WHERE id = ?").bind(id).first();
    if (!exists) return json({ error: "Provider not found" }, 404);
    if (seg[2] === "rules" && req.method === "PUT") {
      const rules = (await readJson(req, 30_000)).rules;
      if (!Array.isArray(rules) || rules.length > 40) bad("Invalid rules.", 422);
      const seen = new Set<string>(), stmts = [env.DB.prepare("DELETE FROM delivery_rules WHERE provider_id = ?").bind(id)];
      for (const r of rules) {
        if (!isRegion(r.region) || seen.has(r.region)) bad("Each region can be listed once.", 422);
        if (!Number.isInteger(r.feeCentavos) || r.feeCentavos < 0 || r.feeCentavos > 10_000_000) bad("A delivery fee is not valid.", 422);
        seen.add(r.region);
        stmts.push(env.DB.prepare("INSERT INTO delivery_rules (provider_id, region, fee_centavos, eta, active) VALUES (?, ?, ?, ?, ?)").bind(id, r.region, r.feeCentavos, String(r.eta ?? "").slice(0, 60), r.active === false ? 0 : 1));
      }
      await env.DB.batch(stmts);
      return json({ ok: true });
    }
    if (req.method === "PUT") {
      const b = await readJson(req, 2000); const name = String(b.name ?? "").trim();
      if (!name || name.length > 80) bad("Enter a provider name.", 422);
      await env.DB.prepare("UPDATE delivery_providers SET name = ?, note = ?, active = ? WHERE id = ?").bind(name, String(b.note ?? "").slice(0, 200), b.active === false ? 0 : 1, id).run();
      return json({ ok: true });
    }
    if (req.method === "DELETE") {
      await env.DB.batch([env.DB.prepare("DELETE FROM delivery_rules WHERE provider_id = ?").bind(id), env.DB.prepare("DELETE FROM delivery_providers WHERE id = ?").bind(id)]);
      return json({ ok: true });
    }
  }
  return json({ error: "Method not allowed" }, 405);
}

// ---------- FAQs ----------
// The whole list is stored as one value. Until the admin saves, the built-in answers are shown and listed here.
async function faqs(env: Env, req: Request) {
  if (req.method === "GET") {
    const row = await env.DB.prepare("SELECT value FROM content WHERE key = ?").bind(FAQ_KEY).first<{ value: string }>();
    if (row) return json({ faqs: JSON.parse(row.value), custom: true });
    return json({ faqs: FAQS.flatMap((g) => g.items.map((i) => ({ q: i.q, a: i.a }))), custom: false });
  }
  if (req.method === "PUT") {
    const list = (await readJson(req, 200_000)).faqs;
    if (!Array.isArray(list) || list.length > 100) bad("Invalid list.", 422);
    const clean = list.map((x: any) => ({ q: String(x?.q ?? "").replace(/\s+/g, " ").trim(), a: String(x?.a ?? "").trim() }));
    for (const f of clean) {
      if (!f.q || !f.a) bad("Every FAQ needs both a question and an answer.", 422);
      if (f.q.length > 250) bad("A question is too long (250 characters at most).", 422);
      if (f.a.length > 3000) bad("An answer is too long (3000 characters at most).", 422);
    }
    await env.DB.prepare("INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(FAQ_KEY, JSON.stringify(clean), nowIso()).run();
    return json({ faqs: clean, custom: true });
  }
  if (req.method === "DELETE") { await env.DB.prepare("DELETE FROM content WHERE key = ?").bind(FAQ_KEY).run(); return json({ ok: true }); }
  return json({ error: "Method not allowed" }, 405);
}

// ---------- website content ----------
async function content(env: Env, req: Request, seg: string[]) {
  if (req.method === "GET") {
    const { results } = await env.DB.prepare("SELECT key, value FROM content").all<{ key: string; value: string }>();
    const text: Record<string, string> = {}, images: Record<string, string> = {};
    for (const r of results) { if (r.key.startsWith("data:")) continue; r.key.startsWith("img:") ? (images[r.key.slice(4)] = r.value) : (text[r.key] = r.value); }
    return json({ text, images, slots: SLOTS });
  }
  if (req.method !== "PUT") return json({ error: "Method not allowed" }, 405);
  const now = nowIso();
  if (seg[1] === "text") {
    const values = (await readJson(req, 120_000)).values;
    if (!values || typeof values !== "object") bad("Invalid request.");
    const stmts = [];
    for (const [k, v] of Object.entries(values as Record<string, string | null>)) {
      if (!isEditablePath(k)) bad(`Unknown field: ${k}`, 422);
      if (v === null) stmts.push(env.DB.prepare("DELETE FROM content WHERE key = ?").bind(k));
      else { if (typeof v !== "string" || v.length > 4000) bad("A value is too long.", 422);
        stmts.push(env.DB.prepare("INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(k, v, now)); }
    }
    if (stmts.length) await env.DB.batch(stmts);
    return json({ ok: true });
  }
  if (seg[1] === "images") {
    const b = await readJson(req, 2000);
    if (!SLOTS.includes(b.slot)) bad("Unknown photo slot.", 422);
    if (b.url === null) await env.DB.prepare("DELETE FROM content WHERE key = ?").bind(`img:${b.slot}`).run();
    else {
      if (typeof b.url !== "string" || !/^\/media\/[a-z0-9-]+\.(jpg|png|webp|avif)$/.test(b.url)) bad("Choose an uploaded photo.", 422);
      await env.DB.prepare("INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(`img:${b.slot}`, b.url, now).run();
    }
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}

// ---------- media ----------
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
async function media(env: Env, req: Request, seg: string[]) {
  if (!seg[1] && req.method === "GET") {
    const l = await env.MEDIA.list({ limit: 300 });
    return json({ files: l.objects.sort((a, b) => +b.uploaded - +a.uploaded).map((o) => ({ url: `/media/${o.key}`, size: o.size, uploaded: o.uploaded.toISOString() })) });
  }
  if (!seg[1] && req.method === "POST") {
    const form = await req.formData(); const file = form.get("file");
    if (!(file instanceof File)) return bad("Choose a photo to upload.");
    const ext = TYPES[file.type]; if (!ext) return bad("Upload a JPG, PNG, WebP or AVIF photo.", 415);
    if (file.size > 8_000_000) return bad("Photos can be up to 8 MB.", 413);
    const key = `${crypto.randomUUID()}.${ext}`;
    await env.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
    return json({ url: `/media/${key}` }, 201);
  }
  if (seg[1] && req.method === "DELETE") {
    if (!/^[a-z0-9-]+\.(jpg|png|webp|avif)$/.test(seg[1])) return bad("Invalid file.");
    await env.MEDIA.delete(seg[1]); return json({ ok: true });
  }
  return json({ error: "Method not allowed" }, 405);
}
