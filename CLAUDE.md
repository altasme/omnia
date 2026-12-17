# CLAUDE.md: OMNIA BIO WELLNESS (Biotechnology and Wellness Storefront)

> Build spec. **Single source of instruction for this build.** It replaces the "Master Website Development Specification" (the source). On any conflict this file wins: note it in `HANDOVER.md` §9 and proceed.
> **Client:** Omnia Bio Wellness · **Builder:** ALTAVENTURES · **Package:** CORE
> **One line:** A premium, art-directed biotechnology and wellness brand site with a frontend storefront (collection, search, filters, product pages), built so an upgrade plugs in without a redesign.
> **Scope: frontend only.** Static and prerendered. No backend, database, auth, bag, checkout, ordering, or PII forms.

**v1 · 2026-12-16**: First house-format spec from the source. _(Bump and add a changelog line on every revision.)_

---

## 0. Prime directives

1. **Audit first.** If a repo exists, inspect it, keep what works, and report framework, assets, gaps, and risks in `DEVELOPMENT_STATUS.md` before changing anything. Do not migrate a working stack. PRIMECELL code may be reused for technical patterns only, never brand, copy, or design.
2. **Frontend only** (§1). If you are about to add a database client, API call, server function, login, cart, checkout, or `/admin`: stop.
3. **Upgrade ready by structure.** All reads go through `src/data/*`; upgrade slots exist and render nothing (§8).
4. **Eligibility fails closed** (§10). A product is absent from the site unless every gate passes.
5. **No hardcoded content in components.** Copy in `src/content/site.ts`, catalog in `src/content/catalog.ts`, policies in `src/content/policies/`.
6. **No fabrication:** no invented history, credentials, certificates, FDA registration, test results, trials, ingredients, specifications, medical benefits, reviews, figures, or contact details.
7. **Money is integer centavos**, formatted only by `formatPHP()`.
8. **No em dashes or en dashes** in copy, comments, or documentation.

**Priority order:** 1 brand perception, 2 homepage, 3 product presentation, 4 mobile, 5 upgrade readiness.

---

## 1. Scope

| | **CORE: BUILD NOW** | **VISTA: RESERVED** | **Commerce: RESERVED (separate quote)** |
|---|---|---|---|
| Nature | Static storefront | CMS and database | Online ordering |
| Pages | Home, About, Products, Product, Quality, FAQs, Contact, Privacy, Terms, 404 | Admin dashboard, News | Cart, checkout, accounts, orders |
| Catalog | File, edited by ALTAVENTURES | Client edits it | Same data plus orders |
| Customer action | Browse, search, filter, view, contact by chat, phone, or email | Same | Order eligible products |
| Domain | Subdomain | Custom .com, first-year hosting | No change |

VISTA as described (+₱1,800) covers the domain, hosting, dashboard, content editing, and news. **It does not include ordering or payments.** Say this to the client before they assume it does.

**Never in CORE:** cart, checkout, payment gateway, accounts, order or inventory management, coupons, reseller or distributor portals, admin or CMS, fulfillment, or any button that pretends to do these.

---

## 2. Blocking inputs

### Hard launch gates

| # | Item | Why |
|---|---|---|
| ★G1 | Official logo (SVG or high-res PNG) | Not supplied with the source; palette is checked against it |
| ★G2 | At least one contact channel: Messenger, WhatsApp, phone, or email | The only customer action |
| ★G3 | Product sheet with regulatory evidence per product (Appendix B) | Without it no product is published. The site may still launch with the empty collection state |

### Content blockers (placeholder, hidden, or omitted)

| # | Item | Until resolved |
|---|---|---|
| ★C1 | Company story, mission, vision, philosophy | Story, mission, and vision sections hidden; drafted philosophy marked draft |
| ★C2 | Banner, molecular art, vial direction references | `MolecularMotif` SVG and neutral still life |
| ★C3 | FAQ answers | Drafts that state no product facts |
| ★C4 | Educational material | Home section hidden |
| ★C5 | Verified documents and sourcing information | Quality page shows values only |
| ★C6 | Legal name, registration, address, social links | Lines and icons hidden |
| ★C7 | Privacy and Terms approval | "Draft, pending approval" banner |
| ★C8 | Domain | `omniabio.altasme.com` (proposed) |

### 2.1 Placeholder Registry

| ID | Location | Renders as | Closed by |
|---|---|---|---|
| PH-01 | Logo, favicon, OG | Serif wordmark "OMNIA" with "BIO WELLNESS" in spaced caps. Do not imitate the emblem | ★G1 |
| PH-02 | Hero, intro, About art | `MolecularMotif` over organic curves | ★C2 |
| PH-03 | Empty collection | "Our collection is being prepared." and a Contact button | ★G3 |
| PH-04 | Product without image | `--pale-green` tile, name, "Image coming soon" | ★G3 |
| PH-05 | Policies | Draft banner | ★C7 |
| PH-06 | Preview samples | Neutral "Sample product A/B/C", badge "Sample", preview builds only | ★G3 |

---

## 3. Tech stack (LOCKED unless an existing repo differs)

React 18, Vite, TypeScript strict, Tailwind CSS, build-time prerender of every route (`vite-react-ssg` or equivalent), Radix UI (menu, accordion, lightbox), self-hosted `@fontsource` (Cormorant Garamond headings, Inter body and navigation), `lucide-react`, AVIF/WebP via `vite-imagetools`, Cloudflare Pages static `dist/`, Cloudflare Web Analytics. No runtime secrets.

---

## 4. Information architecture

**Header:** logo left; Home, About, Products, Quality, FAQs, Contact; "CONTACT US" button right. Sticky after scroll. Mobile: logo, search, hamburger panel with the CTA.

| Route | Page | Priority |
|---|---|---|
| `/` | Home | Critical |
| `/about` | About | High |
| `/products` | Collection (`?q=&category=&sort=`) | Critical |
| `/products/:slug` | Product detail | High |
| `/quality` | Quality and Standards | High |
| `/faqs` | FAQs | Medium |
| `/contact` | Contact | Critical |
| `/privacy`, `/terms` | Policies | Required |
| `*` | Branded 404 | Required |

Reserved and unregistered: `/cart`, `/checkout`, `/account/*`, `/login`, `/admin/*`, `/news/*`. No "coming soon" pages.

---

## 5. File structure

```
src/
  App.tsx  main.tsx  index.css
  config/features.ts
  content/  site.ts  catalog.ts  policies/{privacy,terms}.md
  data/     types.ts  catalog.ts (eligibility filter lives here)  content.ts
  lib/      money.ts  cta.ts  search.ts  seo.ts  analytics.ts
  components/
    layout/   Navbar MobileMenu Footer FloatingMessenger PageTransition
    catalog/  ProductCard ProductGrid ProductGallery InquiryButton
    sections/ HeroSection SectionHeading FeatureCard FAQAccordion CTASection
    ui/       Button Badge EmptyState Placeholder MolecularMotif Prose
  pages/      Home About Products Product Quality FAQs Contact Policy NotFound
public/images/{brand,products,banners,sections}
```

No component imports `content/*` directly. The source's `ContactForm` is not built (Appendix C).

---

## 6. Brand system (provisional until ★G1)

| Token | HEX | Use |
|---|---|---|
| `--emerald` | #064E45 | Primary buttons, headings, footer |
| `--forest` | #0B6255 | Links, eyebrows, secondary |
| `--teal` | #248F85 | Decoration, rules, large icons. **Not small text** |
| `--mint` | #B7DDD3 | Decorative, text on emerald |
| `--pale-green` | #F0F5EC | Section grounds |
| `--white` | #FFFFFF | Main background |
| `--off-white` | #F7F9F7 | Alternate background |
| `--charcoal` | #202B29 | Body text |
| `--silver` | #DDE5E2 | Borders (not the only boundary of a control) |

No other bright colors. Measure every text and background pair to WCAG AA and record ratios in `HANDOVER.md`.

- **Type:** editorial serif headings, Inter 16px body, Inter 500 navigation, 600 buttons. Hero `clamp(2.5rem, 6vw, 5rem)`.
- **Layout:** 12 columns, 1280px max, 96px desktop and 64px mobile section spacing, asymmetric editorial compositions, organic curves between sections.
- **Corners and buttons:** 4px radius, 48px minimum height, visible focus ring.
- **Product photography:** clear glass, white caps, white ground, soft studio shadow, consistent label placement, 4:5.
- **Avoid:** supplement-store look, glassmorphism, neon green, stock lab photos, rounded-everything, clutter.
- **Motion:** gentle reveals, hover states, accordion and page transitions; respect `prefers-reduced-motion`; no heavy libraries.

---

## 7. Data and content schema

```ts
export type Product = {
  id: string; slug: string; name: string;
  category: string | null;
  images: { url: string; alt: string }[];
  shortDescription: string; description: string;
  specifications: { label: string; value: string }[];
  documentation: { title: string; url: string; verified: boolean }[];
  priceCentavos: number | null;              // shown only if supplied and eligible
  visibility: "draft" | "published";
  regulatoryReview: "pending" | "approved" | "restricted";
  classification: "non_drug" | "otc" | "prescription" | "investigational" | "unknown";
  approvalEvidence: { authority: string; reference: string; checkedOn: string } | null;
  restricted: boolean;
  inquiryApproved: boolean;
  featured: boolean; isSample: boolean;
};
```

`site.ts` holds `ORG`, `CONTACT` (null hides the channel), `NAV`, `FOOTER`, `HOME_SECTIONS`, `ABOUT`, `QUALITY`, `FAQS`, `SEO`. These shapes are what a CMS will later return.

---

## 8. Upgrade seam

```ts
export const FEATURES = {
  catalogSource: "static",  // VISTA: "database"
  cms: false,               // VISTA: admin
  news: false,              // VISTA: news and announcements
  commerce: false,          // separate quote: cart, checkout
  accounts: false,          // separate quote
} as const;
```

Reserved, rendering nothing and causing no layout shift: header `AccountSlot` and `BagSlot`, card `CardActionSlot`, product page `PurchaseSlot` (CORE renders `InquiryButton` there). Data functions are async from day one so a database source needs no component changes. The eligibility filter carries over unchanged and must also run server-side in any upgrade.

---

## 9. Pages

**Home**, in `HOME_SECTIONS` order:
1. Hero: "Advancing Wellness Through Science and Innovation." Body: "Discover Omnia Bio Wellness, where a commitment to quality, thoughtful product presentation, and a modern perspective on wellness come together." Buttons EXPLORE COLLECTION, ABOUT OMNIA.
2. Introduction: eyebrow ABOUT OMNIA, "A Modern Perspective on Wellness.", two columns, Learn More.
3. Collection preview: "Discover the Omnia Collection.", up to 4 eligible products; hidden if none.
4. "Guided by Quality. Inspired by Innovation.": Quality Focus, Scientific Perspective, Customer Commitment, as values, not superiority claims.
5. "A Commitment to Quality and Transparency.", verified information only, EXPLORE OUR STANDARDS.
6. "Knowledge Through Innovation.": up to 3 approved cards; hidden until ★C4.
7. FAQ preview: 3 or 4, VIEW ALL FAQs.
8. "Discover Omnia Bio Wellness.", GET IN TOUCH.

**About:** hero "Get to Know Omnia Bio Wellness."; story, philosophy, mission, vision; four values (Quality, Transparency, Innovation, Customer Commitment); closing CTA.

**Collection:** hero, intro, category filter, search, sort, grid (1 or 2 / 2 / 3 or 4 columns), contact CTA, PH-03 when empty. **Card:** image, name, category, short description, price if supplied, View Details.

**Product:** gallery, name, description, verified specifications, verified documents, related eligible products, back to collection, `InquiryButton` only when `inquiryApproved`.

**Quality:** hero, philosophy, documentation, sourcing, transparency principles, contact. With nothing verified, show values without implying testing or certification.

**FAQs:** accessible accordion in three groups: About Omnia, Product Information, Customer Support.

**Contact:** "Let's Connect." Buttons for email, phone, Facebook, Messenger, WhatsApp. No form. A note asks visitors not to send medical histories or prescription details.

**Footer:** logo, "A modern perspective on biotechnology and wellness.", links, contacts, policies, copyright. **Floating contact button:** accessible label, never covers content, hidden if no channel.

---

## 10. Product eligibility (there is no commerce in CORE)

A product leaves `data/catalog.ts` only if **all** are true:
`visibility === "published"`, `regulatoryReview === "approved"`, `classification` is `non_drug` or `otc`, `restricted === false`, `approvalEvidence` is filled, and `isSample === false` (production).

- Failing products appear nowhere: no page, card, search, related list, sitemap, metadata, image folder, or JavaScript bundle. Filter at build time, not in the browser.
- Prescription, investigational, and unknown products have no override flag, listing, price, or inquiry button.
- The source's reference vials (Tirzepatide, NAD+, Retatrutide) are **not** to be published or copied into `public/`. Retatrutide is investigational. Tirzepatide is a prescription medicine, and unregistered vials are the subject of Philippine FDA advisories. NAD+ is `unknown` until evidence shows otherwise.
- No dosage, administration, or medical benefit content anywhere, including FAQs and alt text.
- Documents show only when `verified`.

---

## 11. Analytics

Cloudflare Web Analytics. Events: `view_item`, `search`, `inquiry_click` (channel, product id). No personal data.

---

## 12. Launch integrity

Approved or clearly drafted copy only; licensed or client imagery only, no AI-generated imagery; reference label art is concept material, never presented as a real label; placeholders look like placeholders; no medical or Product structured data for anything not eligible.

---

## 13. Responsive, accessibility, performance, SEO

- Widths 360, 390, 430, 768, 1280, 1440, 1920. No horizontal scroll; 44px touch targets.
- WCAG 2.1 AA: semantic landmarks, one H1, keyboard access, visible focus, focus-trapped menu, meaningful alt text.
- LCP under 2.5s, CLS under 0.1, lazy below the fold, Latin font subset.
- Unique title, description, canonical, and Open Graph per page; `sitemap.xml`; `robots.txt`; favicon; `Organization` JSON-LD; previews `noindex`.

---

## 14. Build sequence

- **M0:** audit, `DEVELOPMENT_STATUS.md`, plan.
- **M1:** tokens, fonts, data layer, eligibility filter with tests, shared components, navbar, footer.
- **M2:** homepage, reviewed on preview before continuing.
- **M3:** remaining pages, search, filters, accordion, contact links.
- **M4:** SEO, accessibility, performance, width and keyboard passes.
- **M5:** client content, `npm run check:launch` (fails on samples in production, no contact channel, no logo, or an ineligible product in `dist/`), `HANDOVER.md`.

Update `DEVELOPMENT_STATUS.md` after each. Never mark untested work complete.

---

## 15. Definition of done

- Every §4 route is prerendered and linked correctly; 404 works.
- A test proves a restricted, pending, prescription, or investigational record never reaches `dist/`.
- Search, filter, and sort survive refresh and back.
- Contact and Messenger links open correctly on a real Android phone and iPhone.
- Build passes, no TypeScript or console errors, no broken images, no secrets.
- No cart, checkout, payment, account, admin, or form code.
- `DEVELOPMENT_STATUS.md` and `HANDOVER.md` complete.

---

## 16. Reserved upgrades (do NOT build)

**VISTA:** custom .com and first-year hosting, admin with login, content editing, programs, news. Catalog moves to the database; publishing still passes §10, and approval fields are not editable by ordinary editors.
**Commerce (separate quote and spec):** cart, checkout, accounts, order handling, server-computed totals, for eligible products only.

---

## 17. Working rules

Proceed phase by phase without unnecessary questions; decide what can reasonably be decided; never invent business or regulatory facts; flag source conflicts once; art-direct every section and avoid template repetition.

---

## 18. Mandatory deliverable

Generate `HANDOVER.md` from Appendix A. The build is incomplete without it.

---

# APPENDIX A: `HANDOVER.md` TEMPLATE

```markdown
# HANDOVER: Omnia Bio Wellness (CORE)
Date: · Spec version: · Preview URL: · Live URL: · Repo:
## 1. Delivered (routes, published products, remaining PH IDs)
## 2. Run and deploy (commands, hosting, output folder)
## 3. Editing content (site.ts, catalog.ts, policies, adding a product)
## 4. Upgrade map (FEATURES switches and slots, current and future)
## 5. Draft content awaiting approval
## 6. Launch status (★G1 to ★G3, contrast ratios, tests)
## 7. Analytics
## 8. Accounts and infrastructure (pointers only, never secrets)
## 9. Known limitations and source conflicts
## 10. Next steps
```

# APPENDIX B: Client request message

> Hi! To finish your website we need: (1) your official logo file; (2) how customers should contact you (Messenger, WhatsApp, phone, email); (3) your story, mission, vision, and FAQ answers; (4) your banner and product photos; (5) your registered business name and address; (6) for each product: name, category, description, specifications, price, photos, and proof of its registration or classification (for example the FDA Philippines registration number, and your licence to sell it). Products can only appear on the site once this is confirmed. Prescription and investigational products cannot be listed.

# APPENDIX C: Changes from the source

| # | Source | Resolution |
|---|---|---|
| C-1 | Excludes ecommerce, cart, and checkout | Per Chief Alta: frontend storefront. Still no cart or checkout |
| C-2 | Contact form that must submit, with server validation | A form needs a backend and collects PII. Replaced with contact buttons. **Confirm with the client, since this differs from the signed scope** |
| C-3 | Next.js style structure | House Vite stack unless a repo already exists |
| C-4 | Teal used for accents | Kept, barred from small text |
| C-5 | Visibility and review status only | Added classification, evidence, and build-time exclusion |
| C-6 | VISTA described without ordering | Commerce reserved separately |

**END OF SPEC**
