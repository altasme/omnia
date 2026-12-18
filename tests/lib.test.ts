import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { formatPHP } from "../src/lib/money";
import { searchProducts } from "../src/lib/search";
import { buildChannels } from "../src/lib/cta";
import { RAW } from "../src/content/catalog";
import type { Product } from "../src/data/types";

describe("money", () => {
  it("formats integer centavos", () => expect(formatPHP(123456)).toMatch(/1,234\.56/));
  it("rejects non-integers", () => expect(() => formatPHP(1.5)).toThrow());
});

const p = (name: string, extra: Partial<Product> = {}): Product => ({ id: name, slug: name, name, category: "A", images: [], shortDescription: "", description: "", specifications: [], documentation: [], priceCentavos: null, visibility: "published", regulatoryReview: "approved", classification: "non_drug", approvalEvidence: null, restricted: false, inquiryApproved: false, featured: false, isSample: false, ...extra });
describe("search", () => {
  const all = [p("Beta", { priceCentavos: 200 }), p("Alpha", { category: "B", priceCentavos: 100 }), p("Gamma")];
  it("filters by text and category", () => {
    expect(searchProducts(all, { q: "alp" }).map((x) => x.name)).toEqual(["Alpha"]);
    expect(searchProducts(all, { category: "B" })).toHaveLength(1);
  });
  it("sorts, with unpriced last", () => {
    expect(searchProducts(all, { sort: "price-asc" }).map((x) => x.name)).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(searchProducts(all, { sort: "name-desc" })[0].name).toBe("Gamma");
  });
});

describe("contact channels", () => {
  it("hides null channels", () => expect(buildChannels({ email: null, phone: null, whatsapp: null, messenger: null, facebook: null, instagram: null }, "x")).toEqual([]));
  it("builds links", () => {
    const c = buildChannels({ email: "a@b.co", phone: "+63 917 123 4567", whatsapp: "+63 917 123 4567", messenger: "omnia", facebook: null, instagram: null });
    expect(c.map((x) => x.href)).toEqual(["https://m.me/omnia", "https://wa.me/639171234567", "tel:+639171234567", "mailto:a@b.co"]);
  });
});

describe("repository rules", () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const q = path.join(d, f); return statSync(q).isDirectory() ? walk(q) : [q]; });
  it("production catalog source ships no reference vials", () => expect(RAW.every((x) => !/tirzepatide|retatrutide|nad\+/i.test(x.name))).toBe(true));
  it("has no em or en dashes in source, docs, or scripts", () => {
    const files = [...walk("src"), ...walk("scripts"), ...walk("plugins"), ...walk("tests"), "CLAUDE.md", "HANDOVER.md", "DEVELOPMENT_STATUS.md", "wrangler.jsonc", ...walk("docs")].filter((f) => /\.(ts|tsx|md|css|mjs|jsonc|html)$/.test(f) && !f.endsWith("lib.test.ts"));
    const bad = files.filter((f) => { try { return /[\u2013\u2014]/.test(readFileSync(f, "utf8")); } catch { return false; } });
    expect(bad).toEqual([]);
  });
  it("registers no admin, login, account, or news route", () => {
    const app = readFileSync("src/App.tsx", "utf8").split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(app).not.toMatch(/path:\s*"(admin|login|account|news)/);
  });
});

import { addLine, buildOrderMessage, clampQty, priceLines, reconcile, setLineQty, subtotal } from "../src/lib/cart";
describe("cart", () => {
  const cat = [p("A", { id: "a", priceCentavos: 1000, inquiryApproved: true }), p("B", { id: "b", priceCentavos: null, inquiryApproved: true }), p("C", { id: "c", priceCentavos: 500, inquiryApproved: false })];
  it("clamps quantity", () => { expect(clampQty(0)).toBe(1); expect(clampQty(500)).toBe(99); expect(clampQty(NaN)).toBe(1); expect(clampQty(2.9)).toBe(2); });
  it("adds and merges lines", () => expect(addLine(addLine([], "a"), "a", 2)).toEqual([{ id: "a", qty: 3 }]));
  it("reconcile drops unknown, unpriced, not inquiry-approved, duplicate, and malformed entries", () => {
    expect(reconcile([{ id: "a", qty: 2 }, { id: "a", qty: 5 }, { id: "b", qty: 1 }, { id: "c", qty: 1 }, { id: "gone", qty: 1 }, null, "x"], cat)).toEqual([{ id: "a", qty: 2 }]);
    expect(reconcile("garbage", cat)).toEqual([]);
  });
  it("prices in integer centavos and builds the message", () => {
    const lines = priceLines(setLineQty([{ id: "a", qty: 1 }], "a", 3), cat);
    expect(subtotal(lines)).toBe(3000);
    const m = buildOrderMessage(lines, { name: "Ana", area: "", notes: "" });
    expect(m).toContain("3 x A");
    expect(m).toContain("Name: Ana");
    expect(m).not.toContain("Delivery area");
  });
});
