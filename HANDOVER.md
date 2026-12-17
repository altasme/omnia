# HANDOVER: Omnia Bio Wellness (CORE)
Date: 2026-12-17 · Spec version: v1 · Preview URL: https://omnia-bio-wellness.vanamaranto1.workers.dev (preview build, noindex) · Live URL: not live (proposed omniabio.altasme.com) · Repo: altasme/omnia

## 1. Delivered
- Routes (all prerendered): `/`, `/about`, `/products`, `/products/:slug`, `/cart`, `/checkout` (both noindex, not in sitemap), `/quality`, `/faqs`, `/contact`, `/privacy`, `/terms`, 404.
- A product can be added to the bag only if it is eligible, `inquiryApproved`, and has `priceCentavos`. A product without a price shows the inquiry button only.
- Published products: **none**. The collection shows PH-03 "Our collection is being prepared." (G3 open).
- Remaining placeholders: PH-02 (molecular line art on inner page heroes; the home hero uses the client banner), PH-03, PH-04 (will show per product without image), PH-05 (policy draft banners). PH-01 is closed (client logo in use). PH-06 samples exist only in preview builds.
- Hidden until supplied: story, mission, vision (C1); educational cards (C4); sourcing (C5); legal name, address, social (C6); every contact channel (G2).

## 2. Run and deploy
```bash
npm install
npm run dev            # local dev (client rendered)
npm test               # unit tests
npm run build          # production: typecheck, prerender to dist/, 404.html, sitemap, robots
npm run build:preview  # adds 3 "Sample" products, noindex, robots Disallow
npm run check:launch   # must pass before go-live
npm run preview        # wrangler dev serves dist/ locally
npm run deploy         # build, check:launch, wrangler deploy
```
- Hosting: **Cloudflare Workers** with static assets (`wrangler.jsonc`, `assets.directory ./dist`, `404-page`). Note: the spec says Cloudflare Pages; Workers was requested for this build and serves the same static `dist/`.
- **Workers Builds (Git connected deploys).** Cloudflare dashboard, Workers & Pages, Create, Import a repository, choose `altasme/omnia`. Settings:
  - Worker name: `omnia-bio-wellness` (must match `wrangler.jsonc`)
  - Production branch: the branch to deploy (currently `claude/hopeful-wright-xg8xa6`; switch to `main` once merged)
  - Build command: `npm run build:preview` while contact channels are missing, then `npm run build`
  - Deploy command: `npx wrangler deploy` (do not use `npm run deploy` here; it would stop on the launch check)
  - Node 22 is pinned by `.node-version`. No environment variables or secrets are needed; optionally set `VITE_SITE_URL`.
  - Before pointing the real domain at a production build, run `npm run check:launch` and require it to pass.
- **Current preview deployment (2026-12-17):** deployed through the Cloudflare API because wrangler's asset upload returned 401 inside the build session. The 48 files of `dist/` are in Workers KV namespace `omnia-bio-wellness-site` and served by a small Worker (`omnia-bio-wellness`) that mirrors the assets behavior. It is a stopgap. Connecting the repo (Workers Builds) replaces the Worker with the proper static-assets version; afterwards delete the KV namespace `omnia-bio-wellness-site` in the dashboard.
- Set the real domain with `VITE_SITE_URL` at build time (default `https://omniabio.altasme.com`).
- Never deploy the preview build to the production domain.

## 3. Editing content
- Copy, contact channels, FAQs, nav: `src/content/site.ts`. Set `CONTACT` values (null hides a channel).
- Policies: `src/content/policies/*.md`.
- Products: `src/content/catalog.ts` (template in the file comments), photos in `public/images/products/<slug>/`.
- A product shows only if published, approved, non_drug or otc, not restricted, evidence filled, not a sample. Otherwise it is removed at build time.
- Do not add the source reference vials (Tirzepatide, NAD+, Retatrutide).

## 4. Upgrade map
| Item | Now | Later |
|---|---|---|
| `FEATURES.catalogSource` | static | database (VISTA) |
| `FEATURES.cms`, `news` | off | VISTA |
| `FEATURES.commerce` | **on** (bag, order by message) | server orders and payments (separate quote) |
| `FEATURES.accounts` | off | separate quote |
| `AccountSlot` | renders nothing | accounts |
| `BagSlot`, `CardActionSlot`, `PurchaseSlot` | live: bag icon, Add to bag | same slots, backed by an order API |
| Checkout send step (`src/pages/Checkout.tsx`) | opens a channel with a prefilled message | POST to `/api/orders` |
| `wrangler.jsonc` | assets only | commented Worker, D1, R2 block |
See `docs/BACKEND_READINESS.md`.

## 5. Draft content awaiting approval
Everything in `site.ts` was drafted from the brief and states values, not facts: home intro, values, transparency text, About philosophy (badged draft), Quality philosophy and principles (badged draft), all FAQ answers (badged draft), Privacy and Terms (banner). No history, credentials, certificates, or product claims are included.

## 6. Launch status
- G1 logo: **met**. G2 contact channel: **open**. G3 product sheet: **open** (site may launch empty).
- `check:launch` currently fails on G2 only.
- Tests: 27 passing, including exclusion of draft, pending, restricted, prescription, investigational, unknown, no-evidence, and sample records.
- Contrast (`node scripts/contrast.mjs`): body charcoal on white 14.59; charcoal/85 on white 9.02; emerald on white 9.62; forest on white 7.26 and on pale-green 6.56; white on emerald 9.62; mint on emerald 6.55; emerald on mint 6.55. Teal on white 3.93 is used only for 48px numerals and decoration. Input borders 4.03.
- Palette check against logo: logo teal measures about #306860, close to `--forest` #0B6255. Palette kept as specified.

## 7. Analytics
Cloudflare Web Analytics is not wired: it needs a beacon token from the client's Cloudflare account (not a secret, but not supplied). Events `view_item`, `search`, `inquiry_click`, `add_to_bag`, `begin_checkout`, `order_message_click` are emitted via `src/lib/analytics.ts` to an optional `window.__omniaTrack` handler. Note that Cloudflare Web Analytics itself records page views only, not custom events, so a handler is needed later.

## 8. Accounts and infrastructure
Cloudflare account and Workers project: to be created by ALTAVENTURES. No credentials in the repo.

## 9. Known limitations and source conflicts
- **Ecommerce (decision by project lead, 2026-12-17):** the spec forbids cart and checkout in CORE and quotes Commerce separately. The lead chose to add a front end bag and checkout anyway. It is order by message: the bag lives in the browser (ids and quantities only), only eligible and priced products can be added, and checkout hands an order summary to Messenger, WhatsApp, or email. There is NO payment, server, order record, or stored personal data. Confirm with the client that this matches what was sold, and note that VISTA (+1,800) still excludes real ordering and payments.
- **Contact form:** the signed source scope has one. CORE has buttons instead (Appendix C-2). Confirm with the client.
- **Privacy and Terms** drafts were updated for the bag and order-by-message. Needs approval (C7).
- **Workers vs Pages:** see section 2.
- Banner is 850px wide, so it is shown at most 1100px wide with faded edges. A higher resolution file would be sharper.
- Fonts are subset to Latin only.

## 10. Next steps
1. Client supplies a contact channel (G2) and product sheets (G3), copy (C1, C3, C4, C5, C6), policy approval (C7).
2. Create the Workers project, deploy a preview build, client review.
3. Finish M4: Lighthouse, screen reader, remaining widths, real phone link tests.
4. Add Cloudflare Web Analytics token.
