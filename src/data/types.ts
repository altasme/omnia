export type Classification = "non_drug" | "otc" | "prescription" | "investigational" | "unknown";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  images: { url: string; alt: string }[];
  shortDescription: string;
  description: string;
  specifications: { label: string; value: string }[];
  documentation: { title: string; url: string; verified: boolean }[];
  priceCentavos: number | null; // shown only if supplied and eligible
  visibility: "draft" | "published";
  regulatoryReview: "pending" | "approved" | "restricted";
  classification: Classification;
  approvalEvidence: { authority: string; reference: string; checkedOn: string } | null;
  restricted: boolean;
  inquiryApproved: boolean;
  featured: boolean;
  isSample: boolean;
};

export type SortKey = "featured" | "name-asc" | "name-desc" | "price-asc" | "price-desc";

export type ContactConfig = {
  email: string | null;
  phone: string | null; // digits with optional leading +, e.g. +639171234567
  whatsapp: string | null; // international digits, no plus
  messenger: string | null; // Facebook page username or id
  facebook: string | null; // full page URL
  instagram: string | null; // full profile URL
};

export type ChannelId = "messenger" | "whatsapp" | "phone" | "email" | "facebook" | "instagram";
export type Channel = { id: ChannelId; label: string; href: string; external: boolean };

export type Faq = { q: string; a: string };
export type FaqGroup = { title: string; items: Faq[] };
export type Value = { title: string; body: string };
