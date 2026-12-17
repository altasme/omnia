import type { Product } from "../data/types";

// PH-06. Neutral layout samples. Bundled ONLY in preview builds (`npm run build:preview`), never in production.
const base: Omit<Product, "id" | "slug" | "name" | "shortDescription" | "description" | "featured"> = {
  category: null,
  images: [],
  specifications: [],
  documentation: [],
  priceCentavos: 125000,
  visibility: "published",
  regulatoryReview: "approved",
  classification: "non_drug",
  approvalEvidence: { authority: "Sample data", reference: "Not a real record", checkedOn: "2026-12-17" },
  restricted: false,
  inquiryApproved: true,
  isSample: true,
};

export const SAMPLES: Product[] = [
  { ...base, id: "sample-a", slug: "sample-product-a", name: "Sample product A", category: "Sample category 1", featured: true,
    shortDescription: "Placeholder text for layout review only.", description: "Placeholder text for layout review only. This is not a real product." },
  { ...base, id: "sample-b", slug: "sample-product-b", name: "Sample product B", category: "Sample category 1", featured: true,
    shortDescription: "Placeholder text for layout review only.", description: "Placeholder text for layout review only. This is not a real product." },
  { ...base, id: "sample-c", slug: "sample-product-c", name: "Sample product C", category: "Sample category 2", featured: true,
    shortDescription: "Placeholder text for layout review only.", description: "Placeholder text for layout review only. This is not a real product." },
];
