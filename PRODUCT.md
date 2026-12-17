# Product

<!-- impeccable:product-schema 1 -->

> Derived from the build spec (CLAUDE.md v1) and the project lead's requests in this session, not from a fresh interview. Inferred facts are marked (inferred).

## Platform

web

## Users
Filipino shoppers (inferred) browsing a biotechnology and wellness brand on their phones first, desktop second. They arrive from Facebook or Messenger (inferred, since Messenger is a primary contact channel), want to judge in seconds whether the brand is credible, find a product, and send an order request. The job: decide whether to trust Omnia, see verified product information, and order by message.

## Product Purpose
Omnia Bio Wellness is a premium biotechnology and wellness brand. The site is a prerendered storefront: collection, search, filters, product pages, a bag, and an order-by-message checkout. There is no payment and no backend yet. Success: a visitor believes the brand, finds an eligible product, and sends an order request.

## Positioning
Verification before presentation: a product appears only after its regulatory evidence is on file, and unverified information is left out rather than implied. A neighbor selling unregistered or prescription products could not truthfully copy this.

## Operating Context
Cloudflare Workers static hosting, built by ALTAVENTURES. Catalog is a file edited by the builder. Contact by Messenger, WhatsApp, phone, or email (none supplied yet). Currency is Philippine pesos in integer centavos.

## Capabilities and Constraints
- Product eligibility fails closed: published, approved, non_drug or otc, not restricted, evidence on file, not a sample. Prescription, investigational, and unknown products never appear.
- No dosage, administration, or medical benefit content anywhere. No invented history, credentials, certificates, registrations, test results, reviews, figures, or contact details.
- No em dashes or en dashes in copy.
- Frontend only: no payment, accounts, or server. Order by message.
- Collection is empty in production until the client supplies product sheets.

## Brand Commitments
- Logo supplied by the client (`public/images/brand/omnia-logo.png`): a leaf-in-circle emblem with the serif wordmark OMNIA in a teal-green gradient. Keep the logo untouched.
- Brand palette tied to the logo: emerald #064E45, forest #0B6255, teal #248F85, mint #B7DDD3, pale green #F0F5EC, charcoal #202B29 (provisional per spec, checked against the logo teal about #306860).
- The client supplied a reference image of translucent glass molecules over pale green water. Direction from the project lead: do not use that file on the website; create an original piece in the same spirit.
- Avoid: supplement-store look, glassmorphism, neon green, stock lab photos, clutter.

## Evidence on Hand
Logo only. No product photos, sheets, testimonials, certifications, or contact channels. Do not fabricate any.

## Product Principles
1. Trust is shown by restraint and verification, never by claims.
2. A product the site cannot verify is absent, not hedged.
3. Ordering must be obvious and low effort on a phone.
4. Every number a visitor reads is true or clearly a sample.

## Accessibility & Inclusion
WCAG 2.1 AA, 44px touch targets, visible focus, reduced-motion respected, keyboard-operable menu and bag.
