# Purple Desserts MVP V1 Scope

**Goal:** A fast, brand-styled store for Dr. Jiggles Gummies and VIBES where customers buy via Paystack and one admin runs brands, products, brand merchandise, posts, orders, receipts, promos and analytics.

**Stack:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, Supabase (Auth, Postgres, Storage), Prisma, Paystack (redirect flow), Resend, Recharts, Upstash Redis (rate limiting), Vercel. Next.js 15 (stable) is the locked version, using `unstable_cache` with `revalidateTag`. The brand guide sets the styling (#E40A7D, #9C01E6, pastel secondaries, Baloo / Poppins / Nunito).

---

## Storefront

- **Hub (`/`):**
  - Announcement bar and header
  - Hero
  - Brands section from the database
  - Best sellers: four items, with the glowing "Browse all products" toggle expanding all published products in place
  - About, static
  - Wholesale enquiry form
  - Testimonials, static
  - Latest posts from the database
  - Footer, with contacts, socials and NAFDAC number from settings. The design's Careers link points to `/contact` in V1 (no Careers page)
- **Brand pages (`/brands/[slug]`):** themed per brand, with a "← Back to Purple Desserts" bar at the top, hero, tagline, story section, a grid of the brand's published products available for purchase, and cross-links to other brands.
  - Brands are dynamic: when the admin adds a new brand, its page exists immediately, appears in the hub's brands section, and takes its colours, logo and hero from the brand's theme fields.
  - All brands share one page template, restyled by theme fields. The Meet the Gang section is custom and static for Dr. Jiggles, so any brand needing something similar would need extra code.
  - **Merchandise section:** below the story and the product grid, a "Merchandise" section wrapped in a React `Suspense` boundary with a `MerchSkeleton` fallback, so the rest of the brand page never waits on it. The async server component inside reads the cached merch of that brand and shows cards with image, name, description, price and a "Buy" button.
    - A merch item is public only if its status is PUBLISHED **and** its brand is published.
    - Merch is a simple one-off item, not part of the cart or checkout in V1. "Buy" opens a prefilled WhatsApp message to the business (it falls back to `/contact` if no WhatsApp number is set in settings). An out-of-stock item shows "Out of stock" and its button is disabled.
    - If a brand has no published merch, the section shows: "No merchandise available for this brand currently."
- **Product page (`/products/[slug]`):** images, price (with sale price), optional variant picker, add to cart, and Product JSON-LD. Added for SEO and variants.
- **Posts (`/news`, `/news/[slug]`)**
- **Static pages:** About, Contact, Privacy, Terms, Cookies
- **Special pages:** themed loading, not-found and error pages
- **Cart and checkout:**
  - Shared cart across brands (drawer, saved on the device). The saved cart holds only product ids, variant ids and quantities. Fresh prices, stock and visibility are fetched through a server action when the drawer opens and at checkout, and the promo field is previewed through a rate-limited server action
  - Guest checkout with name, email, phone, address and state
  - Promo code field
  - Paystack payment
  - Confirmation page and emailed receipt
  - A clear delivery note at checkout and in the order summary, so customers know before paying how delivery works (for example, "Delivery fee is confirmed separately by us after you order"). The wording comes from a `deliveryNote` setting that the admin can edit, seeded with: "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed." If the admin adds a delivery fee to an order, it is tracked with the `deliveryFeePaid` flag.
  - Out-of-stock items can't be added. A product counts as out of stock if `product.inStock` is false, or if it has variants and all of them are out of stock. If only some variants are out of stock, just those variants are disabled in the picker.

---

## Admin (one account, `/admin`)

- **Auth:** a single Supabase Auth admin, public sign-up disabled, server-side checks on every action
- **Dashboard:** revenue, orders, average order value, top products and brands, out-of-stock list (stock is an in/out toggle, so there is no low-stock level), date filter, website vs walk-in split
- **Brands:** CRUD with name, slug (locked once published), tagline, story, logo, optional hub card image, hero, theme colours, order, published
  - Theme colours must stay accessible: the admin picks background and accent colours, the text colour on top of them is calculated automatically (dark or light), and the form blocks saving any pairing below WCAG AA contrast (4.5:1 for body text).
- **Products:** CRUD with brand (picked from a dropdown of existing brands, required, and new brands appear in it automatically), slug (locked once published), price, optional sale price, images, optional variants (each with its own price and optional sale price), bestseller flag, sort order, in/out-of-stock toggle, draft/published
- **Merchandise (`/admin/merch`):** CRUD with name, description, price (typed in naira, stored in kobo), image, in/out-of-stock toggle, brand (required, picked from a dropdown of existing brands) and draft/published status. Merch can be deleted. Every save or delete refreshes the public brand pages straight away.
- **Posts:** CRUD with title, slug (locked once published), category, image, excerpt, body, status. The publish date is set the first time a post is published
- **Orders:** list and filters, detail, status updates, optional delivery fee (with paid/unpaid flag), notes
- **Walk-in sales:** a "New sale" form with products or custom lines, quantity, discount, payment method (cash, transfer or POS) and optional customer name. It generates a receipt and counts in analytics.
- **Receipts:** sequential numbers like `PD-2026-0001`, PDF download, email resend, business details from settings
  - The receipt number is assigned only when an order becomes PAID (walk-in sales get one on creation, since they are paid on the spot). Unpaid or abandoned checkouts never take a number, so there are no gaps.
  - Assign it atomically (a Postgres sequence or a counter row updated inside a Prisma transaction) so simultaneous website and walk-in sales can't collide. Reset the sequence each year.
- **Promos:** code, percentage or fixed, expiry, usage limit, active toggle
- **Wholesale enquiries:** inbox with new/replied status
- **Admin notifications:** a fire-and-forget Resend email to the settings contact email when an order becomes PAID or a wholesale enquiry arrives, sent after the response so it never delays checkout or the form
- **Settings:** business info, NAFDAC number, socials, announcement bar text, receipt footer, checkout delivery note

---

## Data model (prices in kobo)

- **Brand:** name, slug, tagline, story, logo, cardImageUrl (optional, falls back to hero), hero, theme colours (background, accent, calculated text colour), sortOrder, published
- **Product:** brandId, name, slug, description, price, salePrice, images, isBestSeller, sortOrder, inStock, status
- **Variant:** productId, label, price, salePrice, inStock, sortOrder
- **Merch:** brandId, name, description, price (kobo), imageUrl, inStock, status (DRAFT or PUBLISHED), createdAt, updatedAt
- **Order:** receiptNo (empty until paid), source (WEBSITE or WALK_IN), status, customer details, subtotal, discount, deliveryFee, deliveryFeePaid, total, amountPaid, paymentMethod, paystackRef (unique, set when the pending order is created), promoId, promoCode (snapshot), needsAttention (amount mismatch or stock change after payment), notes, paidAt
- **OrderItem:** order, optional product and variant, name and price snapshot, quantity
- **Promo:** code, type, value, expiresAt, usageLimit, usedCount, active
- **Post:** title, slug, category, image, excerpt, body, status, publishedAt
- **Enquiry:** business name, email, city and state, optional phone, message, status
- **ReceiptCounter:** one row per year, used to assign receipt numbers atomically
- **Setting**

**Order statuses:** pending → paid → packed → shipped → delivered, plus cancelled and refunded.

---

## Payments

A unique `paystackRef` (for example a UUID or `PSK-...`) is generated and stored when the PENDING order is created, before the customer is sent to Paystack. Paystack returns this reference to the webhook, and it lets the admin look up an unpaid or failed transaction, since the receipt number doesn't exist until payment succeeds. The reference must be unique in the database.

Paystack checks are server-side. The webhook verifies the signature and marks the order paid idempotently, and the promo usage count only increments once payment succeeds.

---

## Non-functional

- Lighthouse 100 target on public pages, using ISR with on-demand revalidation when the admin saves, `next/image`, `next/font`, and the Paystack redirect flow (no third-party scripts loaded)
- WCAG-conscious contrast, focus states and reduced motion
- SEO: metadata, Open Graph, sitemap, robots, JSON-LD
- Security headers, Zod validation, rate limiting on the enquiry and checkout endpoints

---

## Out of scope for V1

Customer accounts, bundles and gift boxes, scheduled sales, tiered wholesale pricing, multiple admins and roles, CMS for characters and testimonials, quantity-based stock tracking, courier integrations, merch in the cart, checkout, orders, receipts or analytics, and merch variants, sale prices, multiple images or product pages.
