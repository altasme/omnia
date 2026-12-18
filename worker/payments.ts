import type { Env } from "./env";
import { isPaymentKind, needsReceipt, RECEIPT_MAX_BYTES, sniffImage, type PaymentKind, type PublicPaymentMethod } from "../src/lib/payments";
import { findOrder } from "./public";
import { bad, json, nowIso, readJson, throttle } from "./util";

type MethodRow = { id: string; kind: string; name: string; account_name: string | null; account_number: string | null; bank_name: string | null; instructions: string | null; qr_url: string | null; active: number; sort: number };
const KIND_ORDER = "CASE kind WHEN 'gcash' THEN 0 WHEN 'maya' THEN 1 WHEN 'bank' THEN 2 ELSE 3 END";

const methodOut = (r: MethodRow) => ({
  id: r.id, kind: r.kind as PaymentKind, name: r.name, accountName: r.account_name ?? "", accountNumber: r.account_number ?? "", bankName: r.bank_name ?? "",
  instructions: r.instructions ?? "", qrUrl: r.qr_url ?? "", needsReceipt: needsReceipt(r.kind as PaymentKind),
});

// ---------- customer side ----------

// What the payment screen needs: the amount due and the methods the admin has switched on.
export async function paymentInfo(env: Env, req: Request) {
  if (!(await throttle(env, req, "payinfo", 30, 900))) bad("Too many attempts. Please try again in a few minutes.", 429);
  const b = await readJson(req, 2_000);
  const o = await findOrder(env, b.number, b.phone, "number, status, total, payment_status, payment_method");
  const open = o.status === "pending" && o.payment_status !== "confirmed";
  const methods = open ? (await env.DB.prepare(`SELECT * FROM payment_methods WHERE active = 1 ORDER BY ${KIND_ORDER}, sort, name`).all<MethodRow>()).results.map(methodOut) as PublicPaymentMethod[] : [];
  const m = o.payment_method ? JSON.parse(o.payment_method) : null;
  return json({ order: { number: o.number, totalCentavos: o.total, status: o.status, paymentStatus: o.payment_status, method: m ? { kind: m.kind, name: m.name } : null, open }, methods }, 200, { "Cache-Control": "no-store" });
}

// The customer chooses a method. Everything but cash on delivery needs a receipt screenshot, which is stored privately in R2
// (never under /media) and can only be opened by the signed-in admin.
export async function submitPayment(env: Env, req: Request) {
  if (Number(req.headers.get("Content-Length") ?? 0) > RECEIPT_MAX_BYTES + 100_000) bad("That file is too large. Receipts can be up to 5 MB.", 413);
  if (!(await throttle(env, req, "pay", 12, 3600))) bad("Too many attempts. Please try again later.", 429);
  const form = await req.formData();
  const o = await findOrder(env, form.get("number"), form.get("phone"), "id, number, status, payment_status, receipt_key, history");
  if (o.status !== "pending" || o.payment_status === "confirmed") bad("This order can no longer take a payment. Contact us if you need help.", 409);
  const m = await env.DB.prepare("SELECT * FROM payment_methods WHERE id = ? AND active = 1").bind(String(form.get("methodId") ?? "")).first<MethodRow>();
  if (!m) bad("Choose one of the payment methods shown.", 422);
  const kind = m!.kind as PaymentKind;

  let receiptKey: string | null = null;
  if (needsReceipt(kind)) {
    const file = form.get("receipt");
    if (!(file instanceof File) || file.size === 0) bad("Upload a screenshot of your payment receipt.", 422);
    if ((file as File).size > RECEIPT_MAX_BYTES) bad("That file is too large. Receipts can be up to 5 MB.", 413);
    const buf = await (file as File).arrayBuffer();
    const ext = sniffImage(new Uint8Array(buf, 0, Math.min(16, buf.byteLength)));
    if (!ext) bad("Upload the receipt as a JPG, PNG or WebP screenshot.", 415);
    receiptKey = `receipts/${o.id}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    await env.MEDIA.put(receiptKey, buf, { httpMetadata: { contentType: ext === "jpg" ? "image/jpeg" : `image/${ext}` } });
  }
  if (o.receipt_key && o.receipt_key !== receiptKey) await env.MEDIA.delete(o.receipt_key);

  const now = nowIso();
  const history = JSON.parse(o.history) as unknown[];
  history.push({ at: now, status: "pending", by: "customer", note: receiptKey ? `Payment submitted with ${m!.name}, receipt uploaded` : `Chose ${m!.name}` });
  await env.DB.prepare("UPDATE orders SET payment_status = 'submitted', payment_method = ?, receipt_key = ?, payment_submitted_at = ?, updated_at = ?, history = ? WHERE id = ?")
    .bind(JSON.stringify({ id: m!.id, kind, name: m!.name }), receiptKey, now, now, JSON.stringify(history), o.id).run();
  return json({ ok: true, number: o.number, method: { kind, name: m!.name } }, 200, { "Cache-Control": "no-store" });
}

// ---------- admin side ----------

const text = (v: unknown, max: number, label: string, required = false) => {
  const s = typeof v === "string" ? v.replace(/[ \t]+/g, " ").trim() : "";
  if (required && !s) bad(`${label} is required.`, 422);
  if (s.length > max) bad(`${label} is too long.`, 422);
  return s;
};

function parseMethod(b: any) {
  if (!isPaymentKind(b?.kind)) bad("Choose a payment type.", 422);
  const kind = b.kind as PaymentKind;
  const name = text(b.name, 60, "Display name", true);
  const online = needsReceipt(kind);
  const accountName = online ? text(b.accountName, 80, "Account name", true) : "";
  const accountNumber = online ? text(b.accountNumber, 60, kind === "bank" ? "Account number" : "Mobile number", true) : "";
  const bankName = kind === "bank" ? text(b.bankName, 80, "Bank name", true) : "";
  const instructions = text(b.instructions, 600, "Instructions");
  const qr = online && typeof b.qrUrl === "string" ? b.qrUrl.trim() : "";
  if (qr && !/^\/media\/[a-z0-9-]+\.(jpg|png|webp|avif)$/.test(qr)) bad("Choose an uploaded QR image.", 422);
  return { kind, name, accountName, accountNumber, bankName, instructions, qr, active: b.active === false ? 0 : 1 };
}

export async function adminMethods(env: Env, req: Request, id?: string) {
  if (!id) {
    if (req.method === "GET") return json({ methods: (await env.DB.prepare(`SELECT * FROM payment_methods ORDER BY ${KIND_ORDER}, sort, name`).all<MethodRow>()).results.map((r) => ({ ...methodOut(r), active: !!r.active })) });
    if (req.method === "POST") {
      const m = parseMethod(await readJson(req, 4_000)), newId = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO payment_methods (id, kind, name, account_name, account_number, bank_name, instructions, qr_url, active, sort, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)")
        .bind(newId, m.kind, m.name, m.accountName || null, m.accountNumber || null, m.bankName || null, m.instructions || null, m.qr || null, m.active, nowIso()).run();
      return json({ id: newId }, 201);
    }
  } else {
    const row = await env.DB.prepare("SELECT id FROM payment_methods WHERE id = ?").bind(id).first();
    if (!row) return json({ error: "Payment method not found" }, 404);
    if (req.method === "PUT") {
      const m = parseMethod(await readJson(req, 4_000));
      await env.DB.prepare("UPDATE payment_methods SET kind = ?, name = ?, account_name = ?, account_number = ?, bank_name = ?, instructions = ?, qr_url = ?, active = ? WHERE id = ?")
        .bind(m.kind, m.name, m.accountName || null, m.accountNumber || null, m.bankName || null, m.instructions || null, m.qr || null, m.active, id).run();
      return json({ ok: true });
    }
    if (req.method === "DELETE") { await env.DB.prepare("DELETE FROM payment_methods WHERE id = ?").bind(id).run(); return json({ ok: true }); }
  }
  return json({ error: "Method not allowed" }, 405);
}

// The receipt image, for the signed-in admin only.
export async function adminReceipt(env: Env, orderId: string) {
  const row = await env.DB.prepare("SELECT receipt_key FROM orders WHERE id = ?").bind(orderId).first<{ receipt_key: string | null }>();
  if (!row?.receipt_key) return json({ error: "No receipt was uploaded for this order." }, 404);
  const obj = await env.MEDIA.get(row.receipt_key);
  if (!obj) return json({ error: "Receipt file not found." }, 404);
  return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType ?? "application/octet-stream", "Cache-Control": "private, no-store", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox" } });
}
