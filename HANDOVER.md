# HANDOVER: Omnia Bio Wellness (CORE)
Date: 2026-12-17 · Spec version: v1 · Preview URL: https://omnia-bio-wellness.vanamaranto1.workers.dev (preview build, noindex) · Live URL: not live (proposed omniabio.altasme.com) · Repo: altasme/omnia

## 1. Delivered
- Routes (prerendered): `/`, `/about`, `/products`, `/products/:slug` (products added in the admin after a build load live), `/cart`, `/checkout`, `/order-received` (these three noindex), `/faqs`, `/contact`, `/privacy`, `/terms`, 404.
- **Order form** at `/checkout`: customer details, Philippine address by region, delivery option and fee by region, consent. Orders are stored in D1 and appear in the admin. After placing an order the customer goes to `/payment`, then `/thank-you` (see Payments below).
- **Admin at `/admin`:** Orders (Processing, Shipped out with a required tracking number, Completed), Products and prices, Delivery providers with fees per region, Website text and photos, FAQs, Account. See `docs/BACKEND.md`.
- A product can be added to the cart only if it is eligible, `inquiryApproved`, and has a price. A product without a price shows the inquiry button only.
- Published products: **none in production**. The collection shows PH-03 "Our collection is being prepared." until products are added in the admin (G3 open). The preview has 3 sample products and one sample delivery provider ("delete before launch").
- Remaining placeholders: PH-03, PH-04 (will show per product without image), PH-05 (policy draft banners). PH-01 is closed (client logo in use). PH-06 samples exist only in preview builds.
- Hidden until supplied: story, mission, vision (C1); educational cards (C4); sourcing (C5); legal name, address, social (C6); every contact channel (G2).

## 2. Run and deploy
```bash
npm install
npm run dev            # local dev (client rendered)
npm test               # unit tests
npm run build          # production: typecheck, prerender to dist/, 404.html, robots
npm run build:preview  # adds 3 "Sample" products, noindex, robots Disallow
npm run check:launch   # must pass before go-live
npm run preview        # wrangler dev serves dist/ and the API locally (needs .dev.vars with SESSION_SECRET=...)
npm run deploy         # build, check:launch, wrangler deploy
```
- Hosting: **Cloudflare Workers**: static assets from `./dist` plus the API and admin in `worker/index.ts`, with D1 and R2 bindings (`wrangler.jsonc`). Note: the spec says Cloudflare Pages; Workers was requested for this build and serves the same static `dist/`.
- **Workers Builds (Git connected deploys).** Cloudflare dashboard, Workers & Pages, Create, Import a repository, choose `altasme/omnia`. Settings:
  - Worker name: `omnia-bio-wellness` (must match `wrangler.jsonc`)
  - Production branch: the branch to deploy (currently `claude/hopeful-wright-xg8xa6`; switch to `main` once merged)
  - Build command: `npm run build:preview` while contact channels are missing, then `npm run build`
  - Deploy command: `npx wrangler deploy` (do not use `npm run deploy` here; it would stop on the launch check)
  - Node 22 is pinned by `.node-version`. Set the secret `SESSION_SECRET` (any long random string) in Settings, Variables and Secrets. Set the `ENV_MODE` variable in `wrangler.jsonc` to `production` at launch. Optionally set `VITE_SITE_URL`.
  - New database: `npx wrangler d1 migrations apply omnia-bio-wellness --remote`, then create the admin user with `ADMIN_PASSWORD=... node scripts/seed-sql.mjs admin admin` and run the printed SQL with `wrangler d1 execute ... --remote`.
  - Before pointing the real domain at a production build, run `npm run check:launch` and require it to pass.
- **Current preview deployment (2026-12-17):** deployed through the Cloudflare API because wrangler's asset upload returned 401 inside the build session. The files of `dist/` are in Workers KV namespace `omnia-bio-wellness-site` and the same `worker/index.ts` serves them (it reads KV when there is no `ASSETS` binding). The D1 database `omnia-bio-wellness` and R2 bucket `omnia-bio-wellness-media` are real and are the ones named in `wrangler.jsonc`. The KV serving is a stopgap. Connecting the repo (Workers Builds) replaces the Worker with the proper static-assets version; afterwards delete the KV namespace `omnia-bio-wellness-site` in the dashboard.
- Set the real domain with `VITE_SITE_URL` at build time (default `https://omniabio.altasme.com`).
- Never deploy the preview build to the production domain.

## 3. Editing content
- Day to day, use `/admin`: Website (text, photos, contact channels), FAQs, Products, Delivery, Orders. Defaults live in `src/content/site.ts`; an edit in the admin overrides the default and "Restore original" removes the override.
- Policies: `src/content/policies/*.md`.
- Products: `src/content/catalog.ts` (template in the file comments), photos in `public/images/products/<slug>/`.
- A product shows only if published, approved, non_drug or otc, not restricted, evidence filled, not a sample. Otherwise it is removed at build time.
- Do not add the source reference vials (Tirzepatide, NAD+, Retatrutide).

## 4. Upgrade map
| Item | Now | Later |
|---|---|---|
| `FEATURES.catalogSource` | static | database (VISTA) |
| `FEATURES.cms`, `news` | off | VISTA |
| `FEATURES.commerce` | **on** (cart, order form) | payment gateway and automatic payment checks (separate quote) |
| `FEATURES.accounts` | off | separate quote |
| `AccountSlot` | renders nothing | accounts |
| `BagSlot`, `CardActionSlot`, `PurchaseSlot` | live: cart icon, Add to cart | same slots, backed by an order API |
| Checkout send step (`src/pages/Checkout.tsx`) | opens a channel with a prefilled message | POST to `/api/orders` |
| `wrangler.jsonc` | assets only | commented Worker, D1, R2 block |
See `docs/BACKEND.md`.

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
- **Backend and admin (decision by project lead, 2026-12-17):** the spec says frontend only, no admin, no forms that collect personal data. The lead asked for an order form and an admin panel. Built: D1, R2, login, orders, products, delivery, website editing. Consequences to confirm with the client: (1) the site now stores customer personal data, so the Privacy Policy draft was rewritten and needs the client's approval and a retention rule (Philippine Data Privacy Act duties such as registration and a data protection officer are the client's to confirm); (2) VISTA as quoted (+1,800) did not include any of this, so the quote needs revisiting; (3) one admin account exists, with no separate editor role yet.
- **Admin first sign in:** the account `admin` was created with a temporary password and must change it at first sign in. The change is forced. Until it is changed, anyone who knows the temporary password can sign in, so change it straight away.
- **Contact channels (G2)** can now be filled in from the admin (Website, Contact channels). `npm run check:launch` reads the source file, so it will still report G2 until the values are also saved in `src/content/site.ts`, or the check is changed to read the live data.
- **Product pages for products added after a build** are rendered in the browser from the API, so they are not prerendered and are not seen by search engines until the next build. The production sitemap is generated live by the Worker.
- **Ecommerce (decision by project lead, 2026-12-17):** the spec forbids cart and checkout in CORE and quotes Commerce separately. The lead chose to add a front end bag and checkout anyway. It is order by message: the cart lives in the browser (ids and quantities only), only eligible and priced products can be added, and checkout hands an order summary to Messenger, WhatsApp, or email. There is NO payment, server, order record, or stored personal data. Confirm with the client that this matches what was sold, and note that VISTA (+1,800) still excludes real ordering and payments.
- **Contact form:** the signed source scope has one. CORE has buttons instead (Appendix C-2). Confirm with the client.
- **Privacy and Terms** drafts were updated for the cart and order-by-message. Needs approval (C7).
- **Workers vs Pages:** see section 2.
- **Redesign (2026-12-17, Impeccable pass):** the visual system was rebuilt to read as a professional storefront and to remove template patterns. Decisions that differ from the spec, for the client to confirm: headings use Funnel Display instead of Cormorant Garamond; the header carries a search field and a bag, and the "CONTACT US" header button became a Contact link in the nav (Contact is still in the footer and as a call to action band); Products is labeled "Shop" in navigation; there is no ornamental eyebrow text or numbered section.
- **Hero:** the client reference image is NOT used on the site (removed from `public/`). The hero is an original WebGL2 glass molecule over water (`src/components/hero/glassShader.ts`, no libraries). It pauses when off screen or hidden, lowers resolution on slow frames, and falls back to a still on reduced motion or without WebGL. The stills are rendered from the same shader, see `docs/hero-provenance.md`. It is original work inspired by the reference, not a copy.
- **Performance not measured:** the live hero runs a fragment shader every frame. Check on a mid range Android phone before launch and reduce `uScale` quality steps if it drops frames.
- Fonts are subset to Latin only.

## 10. Next steps
1. Client supplies a contact channel (G2) and product sheets (G3), copy (C1, C3, C4, C5, C6), policy approval (C7).
2. Create the Workers project, deploy a preview build, client review.
3. Finish M4: Lighthouse, screen reader, remaining widths, real phone link tests.
4. Add Cloudflare Web Analytics token.

### Changes requested after the first admin release
- **Never indexable:** every page carries `noindex`, every Worker response carries `X-Robots-Tag: noindex`, `robots.txt` disallows all, and there is no sitemap. `npm run check:launch` fails if any prerendered page lacks `noindex`. To allow search engines later, this has to be reversed on purpose in `Seo.tsx`, `worker/index.ts` and `scripts/postbuild.mjs`.
- **Quality page removed** (route, nav link, page and its copy). Product pages no longer show the regulatory record; eligibility is still enforced server side and shown only in the admin.
- **Home:** hero buttons, the three trust points and the quality and transparency section are removed.
- **Hero buttons** are Explore the shop (`/products`) and Track your order (`/track-order`). The tracking page needs the order number plus the mobile number used on the order (last 9 digits compared), is throttled to 10 tries per 15 minutes, gives one generic error for a wrong number or order, and shows only the stage, dates, courier and tracking number.
- **Admin redesign:** `/admin` now has a branded SaaS style console (sidebar navigation, dashboard with order counts and store setup checklist, tabbed and searchable lists, card based forms, switches, status badges, mobile drawer). The visual rules are in `DESIGN.md` under Admin console.
- **Contact page inquiry form:** first name (required), contact number (required), email (optional) and a consent tick. Stored in the D1 `inquiries` table (migration `0002_inquiries.sql`) and listed in `/admin/inquiries` where staff mark them Contacted. Throttled to 5 per hour per connection, with a honeypot. Instagram (`https://www.instagram.com/omniabiowellness`) is a contact channel on the Contact page and footer; it is not used for the floating chat button or order messages. `npm run check:launch` now counts it as a contact channel, so G2 passes, but no Messenger, WhatsApp, phone or email has been supplied yet.
- **About page** redesigned (hero actions, philosophy with imagery, values as a four card grid).
- **Copy** was rewritten in a beauty and wellness voice; FAQs are about ordering, delivery and support.
- **FAQ management:** `/admin/faqs` lets staff add, edit, reorder and remove questions. The list is stored as one JSON value in the D1 `content` table under key `data:faqs` and applied by the site at load. Until it is first saved the built-in answers in `src/content/site.ts` show; "Restore original" deletes the saved list. An empty list hides the home page FAQ section and shows a short message on `/faqs`. FAQs are no longer editable in the Website text editor.
- **Payments (manual):** after the order form the customer lands on `/payment`, picks a method the admin has switched on (GCash, Maya, bank transfer, cash on delivery), sees the amount due and the account details (with a QR if one was uploaded), and for GCash, Maya and bank transfer must upload a receipt screenshot (JPG, PNG or WebP, up to 5 MB, checked by file signature). Cash on delivery needs no receipt. Then `/thank-you` shows the order number and what happens next. The site does not move money and does not verify receipts automatically.
- **Order stages now:** To confirm (new), Processing, Shipped out (tracking number required), Completed, and Cancelled (reason required; possible until an order is completed). An admin must confirm an order, after checking the receipt, before it moves to Processing. Confirming without a submitted payment is possible only by ticking "Payment was arranged another way", and is recorded in the activity log.
- **Payment methods in `/admin/payments`:** add, edit, hide or remove methods. With none active, customers are told Omnia will contact them with payment instructions. Receipts are stored privately in R2 under `receipts/` (never served from `/media`) and opened only by a signed-in admin. The customer reaches the payment screen with the order number and mobile number (the same check as Track your order); returning customers use the "Complete your payment" link on that page.
- **Admin speed:** D1 is in eastern North America (ENAM). The admin now makes one database round trip per screen (session row cached for 15 seconds per Worker instance, counts and lists fetched in single batches, lighter order lists), shows the last answer instantly while refreshing, and the page shell starts the sign-in check and loads the admin code in parallel. If staff are mostly in the Philippines, moving the database to an Asia-Pacific location would cut the remaining delay further (see Next steps).
- **Next steps (payments):** email or SMS when an order is confirmed or shipped; an automatic gateway if the client wants one; move D1 closer to the customers.
- **Cancel and delete orders:** an admin can cancel an order at To confirm, Processing or Shipped out (a reason is required and kept in the activity log; the customer sees it as cancelled). "Delete order" on the order page removes the order and its receipt permanently after a confirmation. Cancel keeps a record, delete does not.
- **Publishing a product (project lead decision, 2026-12-18):** going live is just the "Live on the website" switch plus Save. Any product can be published: there is no regulatory review, approval evidence, product type, restricted flag or product blocklist any more. Only sample products are held back in production. This reverses spec section 10 and its "never publish" list (Tirzepatide, NAD+, Retatrutide), by the project lead's instruction. What is listed, and whether it may lawfully be sold in the Philippines (for example prescription medicines or products needing FDA registration), is now entirely the client's and project lead's responsibility. The builder seeded no such products. `check:launch` still scans the static build for those product names; products added in the admin are not part of that scan.
