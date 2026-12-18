import type { Env } from "./env";
import type { Product } from "../src/data/types";
import { ineligibleReasons, partitionCatalog } from "../src/lib/eligibility";
import { bad, isPreview } from "./util";

// Never publishable, whatever the classification says (CLAUDE.md section 10). Matched against all product text.
const BLOCKED = /\b(tirzepatide|retatrutide|semaglutide|liraglutide|nad\s*\+|nad plus)\b/i;
const CLASSES = ["non_drug", "otc", "prescription", "investigational", "unknown"];
const REVIEW = ["pending", "approved", "restricted"];
const str = (v: unknown, max: number, label: string, required = false) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) bad(`${label} is required.`, 422);
  if (s.length > max) bad(`${label} is too long.`, 422);
  return s;
};
const mediaUrl = (u: unknown, label: string) => {
  const s = str(u, 400, label, true);
  if (!/^(\/media\/[a-z0-9-]+\.(jpg|png|webp|avif)|https:\/\/[^\s]+)$/i.test(s)) bad(`${label} must be an uploaded photo or an https link.`, 422);
  return s;
};

export function parseProduct(env: Env, input: any, id: string): Product {
  if (!input || typeof input !== "object") bad("Invalid product.");
  const slug = str(input.slug, 80, "Slug", true).toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length < 2) bad("Slug may use lowercase letters, numbers and single hyphens.", 422);
  const price = input.priceCentavos;
  if (price !== null && price !== undefined && (!Number.isInteger(price) || price < 0 || price > 100_000_000)) bad("Price is not valid.", 422);
  const ev = input.approvalEvidence;
  const approvalEvidence = ev && (ev.authority || ev.reference || ev.checkedOn)
    ? { authority: str(ev.authority, 200, "Authority"), reference: str(ev.reference, 200, "Reference"), checkedOn: str(ev.checkedOn, 20, "Checked on") } : null;
  const classification = CLASSES.includes(input.classification) ? input.classification : "non_drug";
  const regulatoryReview = REVIEW.includes(input.regulatoryReview) ? input.regulatoryReview : "pending";
  if (input.visibility === "published" && (classification === "prescription" || classification === "investigational"))
    bad("Prescription and investigational medicines can not be listed. Choose another product type or keep this product as a draft.", 422);
  const specs = Array.isArray(input.specifications) ? input.specifications.slice(0, 30) : [];
  const docs = Array.isArray(input.documentation) ? input.documentation.slice(0, 10) : [];
  const images = Array.isArray(input.images) ? input.images.slice(0, 12) : [];
  const p: Product = {
    id, slug, name: str(input.name, 120, "Name", true), category: str(input.category, 60, "Category") || null,
    images: images.map((i: any) => ({ url: mediaUrl(i?.url, "Image"), alt: str(i?.alt, 200, "Image description") })),
    shortDescription: str(input.shortDescription, 300, "Short description"), description: str(input.description, 5000, "Description"),
    specifications: specs.map((s: any) => ({ label: str(s?.label, 80, "Specification label", true), value: str(s?.value, 300, "Specification value", true) })),
    documentation: docs.map((d: any) => ({ title: str(d?.title, 120, "Document title", true), url: mediaUrl(d?.url, "Document link"), verified: d?.verified === true })),
    priceCentavos: price == null ? null : price,
    visibility: input.visibility === "published" ? "published" : "draft",
    regulatoryReview, classification, approvalEvidence,
    restricted: input.restricted === true, inquiryApproved: true,
    featured: input.featured === true, isSample: isPreview(env) && input.isSample === true,
  };
  if (BLOCKED.test(JSON.stringify([p.name, p.slug, p.shortDescription, p.description, p.category]))) {
    if (p.visibility === "published") bad("This product can not be published. Prescription, investigational and unregistered products are never listed.", 422);
    p.restricted = true; p.regulatoryReview = "restricted";
  }
  return p;
}

export const rowToProduct = (row: { id: string; data: string }): Product => ({ ...JSON.parse(row.data), id: row.id });
export async function allProducts(env: Env): Promise<Product[]> {
  const { results } = await env.DB.prepare("SELECT id, data FROM products ORDER BY created_at").all<{ id: string; data: string }>();
  return results.map(rowToProduct);
}
// The eligibility gate. Everything public goes through here, so a product failing any gate is absent from the API.
export async function eligibleProducts(env: Env): Promise<Product[]> {
  return partitionCatalog(await allProducts(env), { allowSamples: isPreview(env) }).eligible;
}
export const liveStatus = (env: Env, p: Product) => { const reasons = ineligibleReasons(p, { allowSamples: isPreview(env) }); return { live: reasons.length === 0, reasons }; };
