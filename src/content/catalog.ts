import type { Product } from "../data/types";

// THE CATALOG (spec section 7). Edited by ALTAVENTURES until VISTA moves it to a database.
//
// EMPTY ON PURPOSE: hard gate G3 is open (no product sheet with regulatory evidence has been supplied).
// The site launches with the empty collection state (PH-03).
//
// A record reaches the site only if ALL are true (src/lib/eligibility.ts, applied at build time):
//   visibility "published", regulatoryReview "approved", classification "non_drug" or "otc",
//   restricted false, approvalEvidence filled, isSample false.
// Do NOT add the source reference vials (Tirzepatide, NAD+, Retatrutide). See CLAUDE.md section 10.
//
// To add a product: copy the template below into RAW, fill it from the client product sheet, put photos in
// public/images/products/<slug>/ (4:5, clear glass, white ground), then run `npm run build` and `npm run check:launch`.
//
// const TEMPLATE: Product = {
//   id: "p-0001", slug: "product-name", name: "Product name", category: null,
//   images: [{ url: "/images/products/product-name/1.webp", alt: "Describe what the photo shows" }],
//   shortDescription: "", description: "",
//   specifications: [], documentation: [],
//   priceCentavos: null,
//   visibility: "draft", regulatoryReview: "pending", classification: "unknown",
//   approvalEvidence: null, restricted: false, inquiryApproved: false, featured: false, isSample: false,
// };

export const RAW: Product[] = [];
