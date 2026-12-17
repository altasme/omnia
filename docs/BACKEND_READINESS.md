# Backend readiness (reserved, not built)

CORE is static. This file records how the backend plugs in later (VISTA, then Commerce) so no redesign is needed. Nothing here is implemented.

## What is already in place
- All reads go through `src/data/catalog.ts`. Every function is async. Swap its body for a fetch to `/api/...` and no component changes.
- `src/config/features.ts` holds the switches (`catalogSource`, `cms`, `news`, `commerce`, `accounts`), all off.
- Slots that render nothing today: `AccountSlot`, `BagSlot`, `CardActionSlot`, `PurchaseSlot` (`src/components/ui/Slots.tsx`).
- `Product` type (`src/data/types.ts`) already carries classification, evidence, and review fields. Money is integer centavos.
- `wrangler.jsonc` contains a commented block for a Worker entry, `ASSETS` binding with `run_worker_first: ["/api/*"]`, D1 (`DB`) and R2 (`MEDIA`).

## Planned shape on Cloudflare Workers
- One Worker serves `dist/` as static assets and handles `/api/*` first.
- D1 tables: `products`, `product_images`, `product_documents`, `categories`; later `customers`, `orders`, `order_items`.
- R2 for product images and verified documents. Images served through the Worker or a public bucket domain.
- Auth (VISTA admin) behind Cloudflare Access or a session cookie; never in the public bundle.

## Non-negotiables for any backend
1. The eligibility rule in `src/lib/eligibility.ts` must run again server-side on every read and write. Approval fields (`regulatoryReview`, `classification`, `approvalEvidence`, `restricted`) must not be editable by ordinary editors.
2. Ineligible products never appear in any API response, sitemap, or search index.
3. Commerce computes totals server-side from integer centavos, for eligible products only.
4. No secrets in the repo. Use `wrangler secret` and `.dev.vars` (git-ignored).

## Decision needed before commerce
The brief asked for a "front end ecommerce website". The spec (CORE) forbids cart, checkout, and ordering, and prices a Commerce build separately. CORE was built to the spec, with the slots above ready.
