import { ORG } from "../data/content";
import type { Product } from "../data/types";

export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") || ORG.siteUrl;
export const absolute = (p: string) => `${SITE_URL}${p === "/" ? "/" : p.replace(/\/$/, "")}`;

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: ORG.name,
  url: SITE_URL,
  logo: `${SITE_URL}/images/brand/omnia-logo.png`,
});

// Only ever called for eligible products (the catalog contains nothing else). No offers: CORE has no commerce.
export const productLd = (p: Product) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  description: p.shortDescription,
  ...(p.images[0] ? { image: `${SITE_URL}${p.images[0].url}` } : {}),
  brand: { "@type": "Brand", name: ORG.name },
});
