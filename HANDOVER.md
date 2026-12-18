# HANDOVER: Omnia Bio Wellness (CORE)
Date: 2026-12-18 · Spec version: v1 (with the departures in section 9) · Preview URL: https://omnia-bio-wellness.vanamaranto1.workers.dev (preview build, noindex) · Live URL: not live (proposed omniabio.altasme.com) · Repo: altasme/omnia (branch `claude/hopeful-wright-xg8xa6`)

Read section 0 first. It is the short list of what must happen before this site takes real orders.

## 0. Go-live checklist (commercial handover)

**Status: ready for client review. NOT ready to take real customer orders until the items marked BLOCKER are done.**

| # | Item | Who | Notes |
|---|---|---|---|
| 1 | **BLOCKER** Sign in at `/admin` as `admin` and set your own password | Client / ALTAVENTURES | The account was created with a temporary password handed over privately. It is not written in this repo. The first sign in forces a change. Until then anyone who knows the temporary password can sign in |
| 2 | **BLOCKER** Add at least one active payment method (`/admin/payments`) | Client | GCash, Maya, bank transfer, cash on delivery. Enter account details and upload a QR if you have one. With none active, customers are told Omnia will contact them |
| 3 | **BLOCKER** Set delivery providers, fees and regions (`/admin/delivery`) | Client | Sample provider already removed |
| 4 | **BLOCKER** Add real products with photos and prices (`/admin/products`), then switch "Live on the website" on | Client | Sample products already removed |
| 5 | **BLOCKER** Add a direct contact channel (Messenger, WhatsApp, phone or email) in `/admin/website` | Client | Only Instagram is set. Order and floating chat links need a chat, call or email channel. `npm run check:launch` reads `src/content/site.ts`, so also put the value there |
| 6 | **BLOCKER** Approve Privacy and Terms (`src/content/policies/*.md`) | Client / legal | Drafts. They now describe stored orders, receipts and inquiries. Agree a retention period for personal data |
| 7 | Connect the repo in Cloudflare Workers Builds (section 2) | ALTAVENTURES / client | Replaces the temporary KV deployment. Then delete KV namespace `omnia-bio-wellness-site` |
| 8 | Production mode is set in `wrangler.jsonc`. Use `npm run build` as the Workers Builds build command and keep `npm run check:launch` passing | ALTAVENTURES | Never point the real domain at a preview build |
| 9 | Point the domain (proposed `omniabio.altasme.com`) and set `VITE_SITE_URL` | ALTAVENTURES | |
| 10 | Test the order flow end to end on a real Android phone and an iPhone | ALTAVENTURES | Not done. See section 6 |
| 11 | Cloudflare Web Analytics token | Client | Needs a beacon token from the client's Cloudflare account |
| 12 | Decide on moving the database near the Philippines | Client / ALTAVENTURES | Optional, see section 9 (admin speed) |

Sample data (3 sample products, the sample delivery provider and the sample image) was removed from the live database on 2026-12-18, and the deployment now runs in production mode (`ENV_MODE=production`). The live database holds one product created in the admin ("Tirze") and two payment methods (GCash, Cash on delivery) entered by the client; review them before launch.

## 1. Delivered
- **Customer routes (prerendered):** `/`, `/about`, `/products`, `/products/:slug`, `/cart`, `/checkout`, `/payment`, `/thank-you`, `/track-order`, `/faqs`, `/contact`, `/privacy`, `/terms`, branded 404. Cart, checkout, payment, thank you and track order are noindex and carry no search metadata. Products added in the admin after a build render in the browser from the API.
- **Shopping flow:** browse and search the collection (filters and sort live in the URL), Add to cart, cart page and slide out cart, order form at `/checkout` (details, Philippine address by region, delivery option and fee by region, consent), then `/payment` (method chosen from those the admin enabled, amount due, account details, QR, receipt screenshot upload required for GCash, Maya and bank transfer; cash on delivery needs none), then `/thank-you` (order number and what happens next). Customers can follow an order at `/track-order` with the order number plus the mobile number used.
- **Contact page:** Instagram link and an inquiry form (first name and contact number required, email and message optional, consent tick). Saved to the admin.
- **Admin at `/admin`:** Overview, Orders, Inquiries, Products, Delivery, Payments, Website (text, photos, contact channels), FAQs, Account. Details in section 3.
- **Hero:** an original WebGL glass molecule over water, no client reference image used.
- **Remaining placeholders:** PH-03 (empty collection) until products are added, PH-04 (per product without an image), PH-05 (policy draft banners). PH-06 samples exist in preview builds only.
- **Hidden until supplied:** story, mission, vision (C1), educational cards (C4), sourcing (C5), legal name and address (C6), every contact channel except Instagram (G2).

## 2. Run and deploy
```bash
npm install
npm run dev            # local dev (client rendered, no API)
npm test               # 30 unit tests
npm run build          # production: typecheck, prerender to dist/, 404.html, robots
npm run build:preview  # adds 3 "Sample" products, noindex, robots Disallow
npm run check:launch   # must pass before go-live
npm run preview        # wrangler dev serves dist/ and the API locally (needs .dev.vars with SESSION_SECRET=...)
npm run deploy         # build, check:launch, wrangler deploy
```
**Hosting:** Cloudflare Workers. `worker/index.ts` serves the static `dist/`, the API under `/api/*` and uploaded media under `/media/*`. Bindings (`wrangler.jsonc`): D1 `omnia-bio-wellness`, R2 `omnia-bio-wellness-media`, assets `ASSETS`, var `ENV_MODE`, secret `SESSION_SECRET`. (The spec says Cloudflare Pages; Workers was requested.)

**Workers Builds (Git connected deploys).** Cloudflare dashboard, open the existing Worker `omnia-bio-wellness`, Settings, Builds, Connect. Choose `altasme/omnia` and authorize the GitHub app. Settings:
- Production branch: `claude/hopeful-wright-xg8xa6` (switch to `main` once merged)
- Build command: `npm run build` (production, no sample products)
- Deploy command: `npx wrangler deploy` (not `npm run deploy`, which would stop on the launch check during review)
- Node 22 is pinned by `.node-version`
- Set the secret `SESSION_SECRET` (any long random string, never committed). Changing it signs every admin out.

**Current deployment (temporary, production mode):** wrangler's asset upload returned 401 inside the build session, so the files of `dist/` were uploaded to Workers KV namespace `omnia-bio-wellness-site` and a Worker of the same name serves them. After Workers Builds succeeds, delete that namespace.

**New database:** `npx wrangler d1 migrations apply omnia-bio-wellness --remote` (migrations 0001 to 0004 are applied on the preview database), then create the admin user: `ADMIN_PASSWORD=... node scripts/seed-sql.mjs admin admin` and run the printed SQL with `wrangler d1 execute`. Set your own password at first sign in.

## 3. Day to day operation (all in `/admin`)
- **Orders:** new orders arrive as **To confirm**. Open the order, check the receipt, then **Confirm** (it moves to **Processing**). Confirming with no receipt needs the "Payment was arranged another way" tick, which is logged. **Ship** needs a tracking number and courier. **Complete** closes it. **Cancel** needs a reason and keeps the record; **Delete order** removes the order and its receipt for good.
- **Payments:** add, edit, hide or remove methods. Receipts are private to signed in admins.
- **Products:** add, edit, remove, price (in pesos, stored as integer centavos), photos, categories. Going live is the "Live on the website" switch plus Save.
- **Delivery:** providers, regions and fee per region. Checkout offers only what covers the customer's region.
- **Website:** edit text and replace photos in listed fields, and contact channels. "Restore original" returns to the built in copy. Defaults live in `src/content/site.ts`.
- **FAQs:** add, edit, reorder, remove. Stored under D1 `content` key `data:faqs`.
- **Inquiries:** mark Contacted, reopen or delete.
- Policies are files: `src/content/policies/*.md`.

## 4. Upgrade map
| Item | Now | Later |
|---|---|---|
| `FEATURES.catalogSource`, `cms`, `commerce` | database, on, on | same |
| `FEATURES.news`, `accounts` | off | separate quote |
| Payment | manual: customer pays outside the site and uploads a receipt, admin confirms | payment gateway with automatic checks (separate quote) |
| Notifications | none | email or SMS on confirmed and shipped orders, and to staff on a new order |
| Admin users | one `admin` user, `role` column ready | editor roles |
See `docs/BACKEND.md` for the API layout and server side rules.

## 5. Draft content awaiting approval
- Privacy and Terms drafts (C7), carrying a "Draft, pending approval" banner.
- Written for this build from the brief and stating no facts: home sections, About copy, announcement bar ("We ship and deliver nationwide. Order online now!"). The client supplied the FAQ, the home collection section, About philosophy and the four values. Confirm that "nationwide" shipping is true before launch.
- No delivery times, returns policy or payment account details have been invented. They come from the admin.

## 6. Launch status
- **G1 logo:** met. **G2 contact channel:** Instagram only, see item 5 above. **G3 products:** none yet.
- **Tests:** 30 unit tests pass (eligibility, money, cart, payments, no dashes in copy). `tsc` is clean for the app and the Worker.
- **`check:launch`:** on a production build it passes logo, no samples, no forms outside the allowed pages, `noindex` on every page. It reports G2 until a direct channel is in `src/content/site.ts`.
- **Browser tested** (Playwright, desktop 1440 and phone 390, no console errors): forced password change, product add and publish, delivery fee by region, order placement, payment with receipt for GCash, bank and cash on delivery, rejection of a fake image, resume payment from tracking, confirm, ship with tracking, complete, cancel, delete, FAQ edit, inquiry with message, footer, logo scroll to top.
- **Not tested:** the live admin screens by hand (only the local copy and API checks), real phone devices and links, Lighthouse scores (LCP under 2.5 s and CLS under 0.1 are targets, not measurements), screen reader pass, widths 360, 430, 768 and 1920 across all pages, hero shader frame rate on a mid range Android phone, keyboard only admin use.
- **Contrast** (`node scripts/contrast.mjs`): body charcoal on white 14.59; emerald on white 9.62; forest on white 7.26 and on pale-green 6.56; white on emerald 9.62; mint on emerald 6.55. Teal on white 3.93 is used only for large numerals and decoration. Admin uses amber and red status tones outside the storefront palette.

## 7. Analytics
Not wired: Cloudflare Web Analytics needs a beacon token. Events `view_item`, `search`, `inquiry_click`, `inquiry_submit`, `add_to_cart`, `begin_checkout` go to an optional `window.__omniaTrack` handler. Cloudflare Web Analytics itself records page views only.

## 8. Accounts and infrastructure (pointers only, no secrets)
- Cloudflare account `7ff766f9140a96dfb1c6fc2fa9d65d8a`, workers.dev subdomain `vanamaranto1`.
- Worker `omnia-bio-wellness`; D1 `omnia-bio-wellness` (id in `wrangler.jsonc`); R2 `omnia-bio-wellness-media`; KV `omnia-bio-wellness-site` (temporary, delete later).
- `SESSION_SECRET` is a Worker secret. It is not in the repo and not in this file. Keep a copy in the client's password manager.
- Ownership: the resources sit in the account above. Confirm that is the account the client wants to own the site, and move them if not.

## 9. Known limitations and departures from the spec
- **Departures decided by the project lead** (confirm each with the client, since the signed scope and the VISTA quote do not cover them): cart and checkout (spec forbade them in CORE), an admin and database (spec said frontend only), storing customer personal data, manual payment with receipt upload, product listing with no regulatory review, Funnel Display headings instead of Cormorant Garamond, a Contact link instead of a "CONTACT US" button in the header, Workers instead of Pages, and a contact form replaced the spec's buttons (Appendix C-2).
- **Product listing:** the lead decided that any product can be published, with no regulatory review, approval evidence, product type, restricted flag or blocklist. This reverses spec section 10. What is listed, and whether it may lawfully be sold in the Philippines (for example anything needing FDA registration or a licence), is the client's responsibility. The launch check still scans the static build for the three reference product names; admin created products are not part of that scan.
- **Personal data:** the site now stores names, addresses, phone numbers, optional emails, order contents and receipt images. Data Privacy Act duties (notice, retention, access, deletion, registration where required) belong to the client. There is no automatic retention or anonymising tool yet. Delete orders and inquiries from the admin.
- **Not indexable by design:** every page carries `noindex`, every response carries `X-Robots-Tag: noindex`, `robots.txt` disallows all and there is no sitemap. `check:launch` fails otherwise. To allow search engines later, reverse this on purpose in `Seo.tsx`, `worker/index.ts` and `scripts/postbuild.mjs`.
- **No payment automation:** the site cannot verify that money arrived. An admin checks each receipt. No email or SMS is sent. Customers learn of progress on `/track-order`, so tell them the page exists.
- **Admin speed:** the database is in eastern North America and most users are in the Philippines. The admin already makes one database trip per screen and shows the last answer instantly while refreshing, but distance remains. Moving D1 to an Asia Pacific location (create a new database, copy the data, keep the old one until confirmed) or enabling read replication would help further.
- **Product pages for products added after a build** render in the browser and are not prerendered. Moot while the site is noindex.
- **Single admin user.** Anyone with the login can see all customer data.
- **Hero shader** runs every frame. It pauses off screen, lowers resolution on slow frames and falls back to a still with reduced motion or without WebGL. Check on a mid range Android phone.
- **Quality page removed** at the lead's request. Eligibility logic is now only "published" (plus no samples in production).
- Fonts are subset to Latin only.

## 10. Next steps
1. Client supplies contact channels, real products, photos, prices, payment details and delivery fees, and approves the policies.
2. Connect Workers Builds, set `ENV_MODE` to `production`, switch to `npm run build`, pass `check:launch`.
3. Remove sample data and the test order, change the admin password.
4. Real phone test of the whole order flow, Lighthouse, screen reader and width passes.
5. Add the analytics token, point the domain.
6. Later, by separate quote: payment gateway, order emails or SMS, editor roles, customer accounts, news.
