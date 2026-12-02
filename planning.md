# Implementation Plan: Purple Desserts MVP V1

This plan builds exactly what `purple-desserts-mvp-v1-scope.md` describes, using the structure, schema and flows in `architecture.md`. It is the reviewed version of the original roadmap. Section 10 lists every change made to it.

**Timeline:** about 21 working days for one developer working full time, in six phases. The original plan allowed 14 days, which is too tight for Paystack integration, four admin operations modules, a dashboard and a proper test pass. Treat the day numbers as estimates and adjust as you go.

---

## 1. Start now: things with waiting time

These depend on other people or services, so begin them on day 1 and let them run while you code.

- [ ] **Paystack business activation.** Test keys work immediately, but live keys need business verification, which can take days.
- [ ] **Resend sending domain.** Add the domain and set the DNS records (SPF, DKIM) so receipt emails don't land in spam.
- [ ] **Production domain and DNS** for the Vercel deployment.
- [ ] **Content from the client** (list in section 8). Several parts of the design are still placeholders.

---

## 2. Phase 1: Foundation, database and auth (Days 1–2)

- [ ] Create the Next.js app with **Next.js 15** (`npx create-next-app@15`; App Router, TypeScript, Tailwind, shadcn/ui, ESLint). Do not use Next 16 in V1. Connect the repo to Vercel so every push gets a preview deployment from day one.
- [ ] Configure fonts with `next/font/google`: `Baloo 2` (Google Fonts' current Baloo, for logo text and display), `Poppins` and `Nunito`. Load only the weights you use.
- [ ] Add Tailwind theme tokens from the brand guide: #E40A7D, #9C01E6, #FFFFFF, #000000 and the pastel secondaries (#FFF6B7, #A8E6CF, #B3E5FC, #FFD3B6).
- [ ] Create the Supabase project. Disable public sign-ups, create the single admin user, and note the id as `ADMIN_USER_ID`.
- [ ] Create the public Storage bucket `media`: public read only, **no** write policies for browser clients. All uploads go through server-issued signed upload URLs.
- [ ] Create the Upstash Redis database and `lib/ratelimit.ts`.
- [ ] Write `prisma/schema.prisma` exactly as in `architecture.md` section 5. Use the pooled `DATABASE_URL` for the app and `DIRECT_URL` for migrations. Run the initial migration.
- [ ] **Add a second migration that enables row-level security on every table (including `Merch`) with no public policies.** Then confirm that a request to the Supabase REST API using the anon key can't read any table.
- [ ] Write `lib/time.ts` (`getLagosYear()` and a Lagos day-key helper using `Intl` with `Africa/Lagos`, or `date-fns-tz`) with unit tests at 31 December 23:30 and 1 January 00:30 Lagos time. `lib/receipts.ts` must use it. Never use `new Date().getFullYear()` for business logic.
- [ ] Write `lib/settings.ts` with the Zod schema for `Setting.socials` (safe parse on read, typed cast to `Prisma.InputJsonValue` on write).
- [ ] Write `lib/contrast.ts` (relative luminance, contrast ratio, automatic dark or light text colour) with unit tests. It moves here from Phase 2 because the seed needs it.
- [ ] Write `prisma/seed.ts`: one `Setting` row (`deliveryNote` = "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed.", NAFDAC placeholder, contacts), plus the **Dr. Jiggles Gummies** and **VIBES** brands. Use placeholder images from `/public` until the real art arrives, take theme colours from the design, and compute `textColor` with `contrast.ts`.
- [ ] Write `requireAdmin()` (checks the Supabase user against `ADMIN_USER_ID`), the `/admin/login` page with a rate-limited attempt path, and `middleware.ts` as an extra guard for `/admin/*`.
- [ ] Configure `next.config.ts`: security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, strict CSP allowing Supabase Storage images only, no Paystack domains needed) and `next/image` remote patterns.
- [ ] Write `lib/revalidation.ts` with the cache tags `brands`, `products`, `merch`, `posts`, `settings`. Use `unstable_cache` with `revalidateTag` (Next.js 15).
- [ ] Create `.env.example` and add every variable to Vercel (list in `architecture.md` section 4).

**Done when:** you can log in as admin, `/admin` redirects you to login when signed out, RLS is verified, the seeded brands exist, and a preview deployment is live.

---

## 3. Phase 2: Admin CMS (Days 3–6)

Rules for every admin mutation: call `requireAdmin()`, validate with Zod, and call `revalidateTag` for the affected tags.

- [ ] **Admin shell:** layout with navigation (works on mobile), shared form components, toasts and confirm dialogs.
- [ ] **Image upload:** a server action that checks `requireAdmin()`, validates file type and size, and returns a signed upload URL.
- [ ] **Money helper:** the admin types naira, the database stores kobo. Never ask the admin to type kobo.
- [ ] **Settings (`/admin/settings`):** business info, NAFDAC number, socials (validated with the `lib/settings.ts` schema), announcement bar text, receipt footer, checkout delivery note.
- [ ] **Brands (`/admin/brands`):** name, slug (locked once published), tagline, story, logo, card image, hero, background and accent colours with a live preview and contrast warning, sort order, published toggle. The server recalculates `textColor` and rejects pairings below 4.5:1 on every save. Brands with products can be unpublished but never deleted.
- [ ] **Products and variants (`/admin/products`):** brand dropdown (required), name, slug (locked once published), description, price and sale price in naira, multiple images, variant rows (label, price, sale price, in/out of stock, sort order), best seller flag, sort order, in/out of stock toggle, draft or published.
- [ ] **Merchandise (`/admin/merch`):** build it next to Products, because the forms share the brand dropdown, `MoneyInput` and `ImageUploader`. Name, description, price in naira (stored as kobo), image, in/out of stock, brand (required), draft or published. Merch can be deleted. Server actions in `src/actions/merch.ts` call `requireAdmin()`, parse with Zod, then `revalidateMerch()`.
- [ ] **Posts (`/admin/posts`):** title, slug (locked once published), category, image, excerpt, body, status. Set `publishedAt` the first time a post is published. Render the body as sanitised Markdown with raw HTML disabled.
- [ ] **Enquiries inbox (`/admin/enquiries`):** list with business name, email, city and state, message, and a NEW / REPLIED toggle.
- [ ] **`lib/notifications.ts`:** a small Resend helper that emails `Setting.contactEmail`. It is called from `markOrderPaid` and the enquiry action (wired up in Phases 3 and 4).

**Done when:** you can add a third brand and a product under it, change a stock toggle, and every form rejects invalid input on the server.

---

## 4. Phase 3: Storefront and dynamic brand experience (Days 7–10)

- [ ] **Visibility helpers** in one place (`getVisibleBrands`, `getVisibleProducts`, `getVisibleMerchByBrand`, and similar). A product shows only if it is published **and** its brand is published. Every page, API route and the sitemap use these helpers.
- [ ] **Global chrome:** announcement bar from settings, responsive header with cart badge, footer with contacts, socials and NAFDAC number from settings. The design's Careers link points to `/contact` in V1 so there is no dead link.
- [ ] **Themed `loading.tsx`, `not-found.tsx` and `error.tsx`.**
- [ ] **`GET /api/products`:** cached, tagged `products`, returns all visible products for the "Browse all" toggle.
- [ ] **Hub (`/`):** hero, brands grid from the database, four best sellers with the glowing "Browse all products" toggle (loads on first click, collapses back to four), static About, wholesale enquiry form (Zod, honeypot, rate limit, admin alert email via `after()`), static testimonials, latest posts.
- [ ] **Brand pages (`/brands/[slug]`):** "← Back to Purple Desserts" bar, theme colours injected as CSS variables from the brand record, hero, story, product grid, cross-links to other brands, and the static Meet the Gang section only for `dr-jiggles`. Unpublished brands return 404.
- [ ] **Brand merchandise section:** below the story and product grid on `/brands/[slug]`, an async `MerchShelf` wrapped in `<Suspense fallback={<MerchSkeleton />}>` reading the cached merch of the brand (tag `merch`). Cards show image, name, description, price and a Buy link to a prefilled WhatsApp chat (fallback `/contact`). Empty state: "No merchandise available for this brand currently."
- [ ] **Product page (`/products/[slug]`):** gallery, sale price with the original struck through, variant picker that disables out-of-stock variants, add to cart (disabled when out of stock), Product JSON-LD with price and availability.
- [ ] **News and static pages:** `/news`, `/news/[slug]`, About, Contact, Privacy (state what personal data is collected and why), Terms, Cookies. Add `sitemap.ts` and `robots.ts` (disallow `/admin` and `/checkout`).
- [ ] Add metadata and Open Graph images from brand and product data.
- [ ] Run a first Lighthouse check on the preview deployment so problems show up early.

**Done when:** the pages match the design in the brand guide's styling, and a brand or product saved in the admin appears on the live preview without a redeploy.

---

## 5. Phase 4: Cart, checkout and Paystack (Days 11–14)

- [ ] **`lib/pricing.ts`** (effective price, promo discount with rounding and caps, totals) with unit tests covering variants, sale prices, percentage rounding and a fixed discount larger than the subtotal.
- [ ] **Cart:** stored in `localStorage` as product id, variant id and quantity only, never prices. Fetch fresh prices and stock for display. Drop removed or unpublished items with a notice. Block out-of-stock items.
- [ ] **Cart drawer** with quantity controls and a subtotal calculated from the fresh prices.
- [ ] **`lib/cart.ts` server actions:** `getCartDetails(lines)` re-reads prices, stock and visibility for the drawer and the checkout page (Zod, line cap), and `previewPromo(code, lines)` returns a display-only discount (rate-limited). Neither writes data.
- [ ] **Checkout page (`/checkout`):** name, email, phone, address, state (all 36 states plus FCT), the delivery note from settings, and a promo field backed by a rate-limited server action.
- [ ] **Order creation action (architecture flow 7.1):** Zod, rate limit, re-fetch everything, check visibility and stock, calculate totals, generate `PSK_<uuid>`, insert the PENDING order with item snapshots, call Paystack initialize, and redirect to `authorization_url`. No Paystack script is loaded anywhere on the site.
- [ ] **`lib/paystack.ts`:** initialize, verify transaction, verify webhook signature.
- [ ] **`lib/orders.ts` and `lib/receipts.ts`:** `markOrderPaid(paystackRef)` (flow 7.2): verify status, currency and amount, atomically claim the order with `updateMany ... status = PENDING`, take the next receipt number from the counter in one SQL statement (year in Lagos time), increment the promo usage, re-check stock and flag `needsAttention` if needed. After the transaction, inside `after()`, send the customer receipt email and the admin alert email (`lib/notifications.ts`, to `Setting.contactEmail`, fire-and-forget).
- [ ] **Webhook (`POST /api/webhooks/paystack`):** read the raw body, verify `x-paystack-signature`, handle only `charge.success`, call `markOrderPaid`, return 500 if it throws so Paystack retries.
- [ ] **Confirmation page (`/checkout/confirmation/[ref]`):** dynamic, no-store, `noindex`. Polls for up to 15 seconds, then verifies with Paystack as a fallback.
- [ ] **Receipts:** signed token helper (`lib/tokens.ts`), PDF generation (for example `@react-pdf/renderer`), `GET /api/receipts/[id]/pdf` (admin session or valid token), and the Resend receipt email sent with `after()`.
- [ ] In the Paystack dashboard, set the webhook URL for test mode (and later for live mode) to your deployed `/api/webhooks/paystack` endpoint.

**Done when:** a test-mode payment produces order PAID, receipt `PD-2026-0001`, a receipt email, an admin alert email and a working PDF link, and replaying the same webhook changes nothing (including no second email).

---

## 6. Phase 5: Operations, walk-in sales and analytics (Days 15–18)

- [x] **Orders (`/admin/orders`):**
  - Filterable table (status, source, date). The default view hides PENDING website orders.
  - An "Awaiting payment" tab with a "Verify with Paystack" button.
  - Order detail with items, totals, customer details and receipt.
  - Status changes limited to the transition table in `architecture.md` 6.6.
  - Editable `deliveryFee` and `deliveryFeePaid`, plus notes. Items, subtotal, discount and total are read-only after PENDING.
  - Highlight `needsAttention` orders.
  - Resend receipt email button.
  - No delete. CANCELLED and REFUNDED receipts show VOID or REFUNDED.
- [x] **Walk-in sales (`/admin/walk-in`):** catalog products and variants plus custom lines, quantities, discount, payment method (cash, transfer, POS), optional customer name and email. Receipt number from the same atomic counter, then an immediate receipt view with PDF print and download and an optional email.
- [x] **Promos (`/admin/promos`):** code (stored uppercase), percentage (1–100) or fixed amount, expiry, usage limit, active toggle. Deactivate instead of delete.
- [x] **Dashboard (`/admin`):** date range filter, KPI cards (revenue, orders, average order value), Recharts charts (website vs walk-in split, top products and brands), an **out-of-stock list**, and a count of orders needing attention.
  - Revenue counts PAID, PACKED, SHIPPED and DELIVERED orders only, plus the delivery fee where it is marked paid.
  - Group days in Lagos time and compute sums as bigint in SQL.

**Done when:** you can run a full sale from checkout to delivered, record a walk-in sale, void one, and the dashboard totals match the orders.

---

## 7. Phase 6: Testing, performance and launch (Days 19–21)

### Testing
- [ ] **Payment flow:** end-to-end test-mode payment; replaying the same webhook many times gives one receipt number and one promo increment.
- [ ] **Concurrency:** fire simultaneous walk-in sales and webhook confirmations and confirm there are no duplicate or skipped receipt numbers.
- [ ] **Failure cases:** wrong amount (order stays PENDING and flagged), webhook never arrives (confirmation fallback marks it paid), transaction error (webhook returns 500 and Paystack retries), item goes out of stock after payment (order PAID and flagged).
- [ ] **Receipt numbering:** test the year logic with the clock set to 31 December 23:30 Lagos time, and confirm the counter restarts in the new year. Confirm the code path goes through `lib/time.ts`, and grep the codebase for `getFullYear()` outside it.
- [ ] **Security:** anon-key REST access returns nothing; every `/admin` page, action and API route refuses a signed-out request; a tampered or expired receipt token is rejected; sign-up is disabled; rate limits trigger on checkout, promo, enquiry and login.
- [ ] **Visibility:** an unpublished brand's products disappear from the hub, brand page, "Browse all", product URLs and sitemap, and its merch disappears from its brand page. Draft merch is never shown.
- [ ] **Brand themes:** a brand colour pairing below 4.5:1 is rejected on the server even if the client check is bypassed.

### Performance and accessibility
- [ ] Lighthouse (mobile profile) on `/`, `/brands/dr-jiggles` and `/products/[slug]` on a deployed build: 100 for Accessibility, Best Practices and SEO, and 100 as the Performance target. Preview deployments are `noindex`, so score SEO on a production deployment.
- [ ] Confirm no Paystack script loads on any page.
- [ ] Keyboard-only walkthrough with visible focus rings, an automated accessibility scan, and `prefers-reduced-motion` check on the glowing link.
- [ ] Test on a real phone over a slow connection.

### Go-live checklist
- [ ] Paystack live keys in Vercel and the live webhook URL set in the Paystack dashboard.
- [ ] Production domain, HTTPS and Resend domain verified.
- [ ] Real settings, NAFDAC number, contacts and socials entered. All placeholder content removed.
- [ ] Strong admin password set.
- [ ] A real small live payment made and refunded to confirm the full flow.
- [ ] Database backups understood: check what your Supabase plan includes, and note that free-tier projects pause after inactivity, which is not suitable for a live store.

---

## 8. Content and assets needed from the client

The design still contains placeholders. Collect these during Phases 1–3:

- Real product photos for every gummy and bar, and hero photos for both brands
- Dr. Jiggles logo and character art, VIBES logo
- About story, VIBES story, and a founder or team photo
- Six character profiles for Meet the Gang (names, roles, two lines each, favourite gummy)
- The Honey Bar price (the design shows a placeholder)
- Merchandise photos, names, descriptions and prices per brand, and the business WhatsApp number (used by the merch Buy button)
- Two real testimonials
- Business address, phone, email and social links
- NAFDAC registration number and any trust badge
- Launch posts for the News section (at least three)
- Legal text for Privacy, Terms and Cookies

---

## 9. Risks and how this plan handles them

| Risk | Handling |
|---|---|
| Paystack live activation takes longer than expected | Started on day 1, test mode used for everything else |
| Real content and images arrive late | Seeded placeholders keep the build moving; a content checklist is tracked |
| Receipt number gaps or duplicates | Numbers are assigned only at PAID, in one atomic SQL statement, tested under concurrency |
| Paid orders stuck as pending | Confirmation-page fallback and an admin "Verify with Paystack" button |
| Database exposed through the Supabase REST API | RLS migration in Phase 1 and a test in Phase 6 |
| Lighthouse scores slipping late | First audit in Phase 3, then checks after each phase |
| The 21-day estimate slips | Phases 5 and 6 are the only ones that can lose scope safely (for example, charts can be simplified), because Phases 1–4 are the sellable core |

---

## 10. Changes from the original roadmap

| # | Problem in the original | Fix |
|---|---|---|
| 1 | No step to enable row-level security, leaving every table open to the public Supabase key. | Added in Phase 1, tested in Phase 6 |
| 2 | The seed ran before `contrast.ts` existed, but seeded brands need a valid `textColor`. | `contrast.ts` moved to Phase 1 |
| 3 | Storage was described with "admin-only write policies", which conflicts with the architecture's signed-URL uploads. | Public read only, uploads through server-issued signed URLs |
| 4 | Upstash and rate limiting were not scheduled at all, though checkout, promo, enquiry and login need them. | Added in Phase 1 and applied in Phases 3 and 4 |
| 5 | "Lazy-loaded Paystack trigger" and "verify Paystack script is absent outside `/checkout`". The redirect flow needs no script. | Redirect to `authorization_url`; no Paystack script anywhere |
| 6 | The webhook task only mentioned HMAC verification and receipt numbers. It missed the amount check, the atomic claim, the confirmation fallback and failure handling. | Full `markOrderPaid` flow in Phase 4 |
| 7 | The cart showed a "kobo subtotal" without saying where prices come from, which invites stale or tampered prices. | Cart stores ids and quantities only; prices fetched fresh |
| 8 | Order status was described as a simple `PENDING` → `DELIVERED` progression. | Enforced transition table, no manual PAID, no deletes, Verify with Paystack button, Awaiting payment tab |
| 9 | Dashboard listed a "low/out-of-stock alert list", but stock has no quantities. | Out-of-stock list only |
| 10 | Missing from the roadmap: `/api/products` for "Browse all", the visibility helpers, `cardImageUrl`, `publishedAt`, the pricing, orders, tokens and receipts libraries. | Added to the phases that use them |
| 11 | Admins would type kobo into price fields. | Naira input converted to kobo |
| 12 | Posts editor could render unsafe HTML. | Sanitised Markdown with raw HTML disabled |
| 13 | Slug changes after publishing would break URLs and SEO. | Slugs locked once published |
| 14 | No lead time for Paystack activation, Resend domain verification, DNS or client content. | New "Start now" section and content checklist |
| 15 | The QA phase had only three test groups. | Added failure cases, receipt-year boundary, security, visibility, theme and go-live checks |
| 16 | 14 days was unrealistic for the scope. | 21-day estimate with rebalanced phases |
| 17 | Open decisions: Next.js version, admin notifications, Careers link, delivery note wording. | Next.js 15 locked, `lib/notifications.ts` added, Careers points to `/contact`, default note seeded |
| 18 | No planned home for cart hydration and the promo preview, although the cart stores only ids. | `lib/cart.ts` server actions added to Phase 4 |
| 19 | `Brand.slug` and `Post.slug` locking was missing from `project_context.md`; the scope file used older wording on stock and Paystack. | All four documents aligned |
| 20 | `Setting.socials` is a loosely typed `Json` field. | Zod schema in `lib/settings.ts`, built in Phase 1 |
| 21 | Lagos time had no single helper, so the receipt year could use UTC by accident. | `lib/time.ts` in Phase 1, with boundary tests and a grep check in Phase 6 |
| 22 | Lighthouse SEO cannot reach 100 on a preview deployment because previews are `noindex`. | SEO scored on a production deployment (Phase 6) |
| 23 | No place for brand merchandise. | `Merch` model (RLS in Phase 1), `/admin/merch` in Phase 2, streamed brand page section in Phase 3, visibility test in Phase 6 |
