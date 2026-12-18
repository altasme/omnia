import type { Product } from "../data/types";

// Pure and dependency free: used by the build plugin, the tests and check:launch.
// Putting a product live is just publishing it (project lead decision). Only sample products are held back in production.

export type EligibilityOptions = { allowSamples: boolean };

export function ineligibleReasons(p: Product, opts: EligibilityOptions): string[] {
  const r: string[] = [];
  if (p.visibility !== "published") r.push("visibility is not published");
  if (p.isSample && !opts.allowSamples) r.push("sample product in production");
  if (p.isSample !== true && p.isSample !== false) r.push("isSample not boolean");
  return r;
}

export const isEligible = (p: Product, opts: EligibilityOptions) => ineligibleReasons(p, opts).length === 0;

export type Partition = {
  eligible: Product[];
  excluded: { id: string; slug: string; name: string; reasons: string[] }[];
};

export function partitionCatalog(raw: Product[], opts: EligibilityOptions): Partition {
  const eligible: Product[] = [];
  const excluded: Partition["excluded"] = [];
  for (const p of raw) {
    const reasons = ineligibleReasons(p, opts);
    if (reasons.length === 0) eligible.push(sanitize(p, opts));
    else excluded.push({ id: p.id, slug: p.slug, name: p.name, reasons });
  }
  return { eligible, excluded };
}

// Only documents marked verified ever ship; price only if an integer centavo amount.
function sanitize(p: Product, _opts: EligibilityOptions): Product {
  return {
    ...p,
    documentation: p.documentation.filter((d) => d.verified === true),
    priceCentavos: Number.isInteger(p.priceCentavos) ? p.priceCentavos : null,
    inquiryApproved: p.inquiryApproved === true,
  };
}
