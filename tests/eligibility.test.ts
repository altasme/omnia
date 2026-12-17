import { describe, expect, it } from "vitest";
import { partitionCatalog, ineligibleReasons } from "../src/lib/eligibility";
import type { Product } from "../src/data/types";

const good: Product = {
  id: "g1", slug: "good-one", name: "Good One", category: "Cat", images: [], shortDescription: "s", description: "d",
  specifications: [], documentation: [{ title: "A", url: "/a.pdf", verified: true }, { title: "B", url: "/b.pdf", verified: false }],
  priceCentavos: 12500, visibility: "published", regulatoryReview: "approved", classification: "non_drug",
  approvalEvidence: { authority: "Authority", reference: "REF-1", checkedOn: "2026-12-01" }, restricted: false, inquiryApproved: true, featured: false, isSample: false,
};
const v = (o: Partial<Product>): Product => ({ ...good, id: o.id ?? "x", slug: o.slug ?? "x", ...o });
const prod = { allowSamples: false };

describe("eligibility fails closed (spec section 10)", () => {
  it("accepts a fully verified non_drug or otc product", () => {
    expect(partitionCatalog([good, v({ id: "o", slug: "o", classification: "otc" })], prod).eligible).toHaveLength(2);
  });
  const bad: [string, Partial<Product>][] = [
    ["draft", { visibility: "draft" }],
    ["pending review", { regulatoryReview: "pending" }],
    ["restricted review", { regulatoryReview: "restricted" }],
    ["prescription", { classification: "prescription" }],
    ["investigational", { classification: "investigational" }],
    ["unknown classification", { classification: "unknown" }],
    ["restricted flag", { restricted: true }],
    ["no evidence", { approvalEvidence: null }],
    ["blank evidence", { approvalEvidence: { authority: "", reference: "x", checkedOn: "x" } }],
    ["sample in production", { isSample: true }],
  ];
  it.each(bad)("excludes %s", (_n, o) => {
    const r = partitionCatalog([v({ id: "bad", slug: "bad-slug", name: "Bad Name", ...o })], prod);
    expect(r.eligible).toHaveLength(0);
    expect(r.excluded[0].reasons.length).toBeGreaterThan(0);
  });
  it("a malformed record (missing fields) is excluded, never thrown or included", () => {
    const r = partitionCatalog([{ id: "m", slug: "m", name: "M" } as unknown as Product], prod);
    expect(r.eligible).toHaveLength(0);
  });
  it("allows samples only when explicitly in preview", () => {
    expect(ineligibleReasons(v({ isSample: true }), { allowSamples: true })).toEqual([]);
  });
  it("strips unverified documents and non-integer prices from shipped records", () => {
    const [p] = partitionCatalog([v({ priceCentavos: 12.5 as unknown as number })], prod).eligible;
    expect(p.documentation.map((d) => d.title)).toEqual(["A"]);
    expect(p.priceCentavos).toBeNull();
  });
});
