# Backend (built)

One Cloudflare Worker (`worker/index.ts`) serves the prerendered site and the API. D1 holds data, R2 holds photos.

## Layout
| Path | What |
|---|---|
| `worker/index.ts` | Router, static serving, `/media/*`, `X-Robots-Tag: noindex` on every response (no sitemap) |
| `worker/public.ts` | `GET /api/catalog`, `GET /api/content`, `GET /api/delivery?region=`, `POST /api/orders` |
| `worker/admin.ts` | Everything under `/api/admin/*` (login, orders, products, delivery, content, media) |
| `worker/products.ts` | Product validation and the eligibility gate |
| `worker/auth.ts` | PBKDF2 password hashing, signed session cookie |
| `migrations/0001_init.sql` | D1 schema |
| `scripts/seed-sql.mjs` | Creates the admin user and the preview sample data |
| `src/admin/*` | The `/admin` app, loaded only on `/admin` |

## Bindings (wrangler.jsonc)
`DB` (D1 `omnia-bio-wellness`), `MEDIA` (R2 `omnia-bio-wellness-media`), `ASSETS` (static files), var `ENV_MODE` (`preview` or `production`), secret `SESSION_SECRET`.
`SESSION_SECRET` is set in the Cloudflare dashboard (Workers, Settings, Variables and Secrets) and is never committed. Any long random string works. Changing it signs every admin out.

## Rules enforced on the server (not just in the browser)
- **Eligibility** (`src/lib/eligibility.ts`) runs on every catalog read. A product failing any gate is not in any API response or the sitemap. Samples count only when `ENV_MODE` is `preview`.
- **Never publishable:** names matching tirzepatide, retatrutide, semaglutide, liraglutide or NAD+ are refused on publish and forced to restricted.
- **Orders are priced from the database.** The browser sends product ids and quantities only. The delivery fee comes from the provider and region rule.
- **Order stages** move forward one step at a time: Processing, Shipped out, Completed. Shipped out needs a tracking number.
- **Admin:** password hashed with PBKDF2 (100,000 rounds), HttpOnly SameSite=Strict cookie, 12 hour session, login throttled (8 tries per 15 minutes per connection), every write needs an `X-Requested-With` header and a same-origin `Origin`. A password change ends all other sessions. The first sign in forces a new password.
- **Uploads** accept JPG, PNG, WebP and AVIF only (no SVG), up to 8 MB.
- **Website text:** only the fields listed by `src/lib/contentPaths.ts` can be edited. Links, ids and addresses are excluded, so an edit can not redirect a visitor.
- Order form: honeypot field, 5 orders per hour per connection, consent required.

## Not built (next steps, separate quotes where noted)
- Online payment gateway and automatic receipt checking. Payment today is manual: the customer pays outside the site and uploads a receipt, and an admin confirms the order.
- Email or SMS to the customer and to staff (new order, shipped with tracking). Needs an email provider.
- Customer order tracking page and customer accounts.
- More than one admin user and roles. The table has a `role` column ready. Spec section 16 says approval fields must not be editable by ordinary editors, so add an editor role before giving anyone else access.
- Stock levels, coupons, refunds, order cancellation.
- Data retention and deletion tooling. Order data includes personal details: agree a retention period with the client and add a delete or anonymise action.
