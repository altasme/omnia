# DEVELOPMENT STATUS: Omnia Bio Wellness (CORE)

Spec: CLAUDE.md v1 (2026-12-16). Updated 2026-12-18.

## M0 Audit
- Repo was empty (no commits). Greenfield, so the locked stack applies: React 18, Vite, TypeScript strict, Tailwind 4, `vite-react-ssg`, Radix, `@fontsource`, `lucide-react`.
- Assets supplied: logo (512px PNG, transparent), banner (850x315 glass molecules). Both used. No product sheet, contact channel, or copy supplied.
- Risks: see HANDOVER.md section 9.

## Milestones
| M | Status | Notes |
|---|---|---|
| M0 Audit | Done | |
| M1 Tokens, fonts, data layer, eligibility with tests, shared components, nav, footer | Done | 30 unit tests pass |
| M2 Homepage | Built, reviewed on desktop and mobile screenshots | Awaiting client review on a preview URL |
| M3 Remaining pages, search, filters, accordion, contact links | Built | Search/filter/sort live in URL; verified only with 3 preview samples |
| M4 SEO, accessibility, performance | Partly done | robots (disallow all, noindex everywhere), canonical, OG, JSON-LD, contrast table, skip link, focus-trapped menu done. Not yet done: Lighthouse LCP/CLS numbers, screen reader pass, 360/430/768/1920 widths, real phone checks |
| Cart and checkout (added 2026-12-17 on lead decision) | Built and browser tested | Bag persists in localStorage, stale ids dropped, totals in integer centavos, order message via channel or copy. No payment or backend |
| Redesign (Impeccable, 2026-12-17) | Built, browser checked at 1440 and 390 | New tokens, Funnel Display type, original WebGL hero, storefront header with search and bag drawer, filter sidebar, product buy box with verification record. `impeccable detect` reports 0 findings |
| Backend and admin (2026-12-17, lead decision) | Built, tested locally and on the preview | Worker API, D1, R2, `/admin` (orders, products, delivery, website), order form. 34 unit tests. Browser tested end to end: forced password change, add product, customer order, ship with tracking, complete, edit text |
| M5 Client content, check:launch, HANDOVER | Partly | `check:launch` works and currently FAILS on G2 (no contact channel), as designed |

## Verified
- `tsc` clean, `vitest` 30 passing, production build prerenders 10 routes plus 404.html. After the redesign `check:launch` on a production build passes everything except G2.
- Injected a prescription record into the catalog: excluded at build, 0 files in `dist/` contain it.
- Playwright on `wrangler dev` at 1440 and 390: no console errors, no hydration errors, no horizontal scroll across all routes.

## Not verified
- Messenger/WhatsApp/phone links on real Android and iPhone (no channels supplied).
- Deployment to Cloudflare (no credentials used).
- Performance budgets.

## Update 2026-12-18 (commercial handover)
- Added after the first admin release: manual payments (`/payment`, `/thank-you`, receipt upload, payment methods in `/admin/payments`), order confirmation before Processing, cancel and delete orders, tracking page, FAQs, inquiry form with message and admin inbox, footer redesign, admin redesign and speed work, product publishing without regulatory gates, Quality page removed, site never indexable.
- Browser tested on a local copy and smoke tested on the preview. Not tested: live admin by hand, real phones, Lighthouse, screen reader.
- `check:launch` on a production build fails only on the missing direct contact channel (Instagram alone does not satisfy ordering links). Go-live checklist: HANDOVER.md section 0.
