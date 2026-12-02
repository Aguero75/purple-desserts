# Purple Desserts: Project Context (MVP V1)

This document is the single source of truth for building the Purple Desserts store. It combines the project context, the locked decisions and the system architecture, with the fixes from the architecture review already applied (see section 9 for the review log).

---

## 1. Project overview

**What:** An e-commerce platform for Purple Desserts Limited, a Lagos confectionery company. It has a hub site and one themed page per brand. Launched brands: **Dr. Jiggles Gummies** and **VIBES**. More brands can be added later by the admin.

**Who uses it:**
- **Customers:** browse brands and products, pay with Paystack as guests (no accounts).
- **Admin (one account):** manages brands, products, brand merchandise, posts, orders, receipts (including walk-in sales), promo codes, wholesale enquiries and settings, and reads the analytics dashboard.

**Frontend design:** already done (PDF). The hub, Dr. Jiggles page and VIBES page are the visual reference.

**Branding:** the brand style guide wins over the website mock-up's styling.
- Primary: #E40A7D (pink), #9C01E6 (purple), #FFFFFF, #000000
- Secondary: #FFF6B7, #A8E6CF, #B3E5FC, #FFD3B6
- Fonts: Baloo (logo text), Poppins (subheadings), Nunito (body)
- Tagline: "...Making Celebrations Sweeter"

---

## 2. Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, locked), TypeScript, Tailwind, shadcn/ui |
| Auth, database, files | Supabase (Auth, Postgres, Storage) |
| ORM | Prisma on Supabase Postgres |
| Payments | Paystack (redirect flow, no Paystack script on the site) |
| Email | Resend |
| Charts | Recharts |
| Rate limiting | Upstash Redis |
| Hosting | Vercel |

Dropped from earlier drafts: Appwrite, Neon, UploadThing.

---

## 3. Locked decisions

**Catalogue**
- Single items only (no bundles or gift boxes in V1).
- Variants are optional per product.
- Stock is an admin in/out-of-stock toggle (no quantities).
- One shared cart across brands, one checkout.
- Money is stored as integers in kobo. Naira only.
- Brand merchandise (`Merch`) is a separate, simple one-off catalogue shown only on brand pages. It is not in the cart, orders or analytics. "Buy" opens a prefilled WhatsApp message (falls back to `/contact`). A merch item is public only if it is published and its brand is published.

**Checkout and operations**
- Paystack only. Guest checkout, no customer login.
- The admin can optionally add a delivery fee to an order. Checkout shows an admin-editable delivery note.
- Order statuses: PENDING → PAID → PACKED → SHIPPED → DELIVERED, plus CANCELLED and REFUNDED.
- Receipts: sequential `PD-YYYY-NNNN`, assigned only when an order becomes PAID. Walk-in customers get receipts through the admin "New sale" form.

**Admin and content**
- One admin with a simple password login.
- Testimonials, the About story and the Meet the Gang profiles are static (hardcoded).
- Next.js 15 (latest stable) is the locked version, using `unstable_cache` with `revalidateTag`. Next 16 is not used in V1.
- The admin gets a fire-and-forget Resend email at `Setting.contactEmail` when an order becomes PAID or a wholesale enquiry is created.
- The design's footer Careers link points to `/contact` in V1.
- `Setting.deliveryNote` is seeded with: "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed." The admin can edit it.
- Brand pages live at `/brands/[slug]` on one domain, all using one shared template restyled by theme fields.
- The best sellers section shows four items, with a glowing "Browse all products" toggle that expands all published products in place and collapses back.
- Brand theme colours must pass WCAG AA contrast (4.5:1) and text colour is calculated automatically. `textColor` is whichever of `#111111` or `#FFFFFF` has the higher contrast with `bgColor`, and must reach 4.5:1 on `bgColor`. The text colour used on accent surfaces (computed the same way from `accentColor`, not stored) must reach 4.5:1 on `accentColor`. `accentColor` against `bgColor` must reach 3:1 (non-text UI contrast). The accent is used only for surfaces such as buttons, badges, bands and borders, never as a text colour.
- Loading, not-found and error pages are themed. Lighthouse target is 100 on all four categories for public pages.

---

## 4. Scope summary

**Storefront:** hub, brand pages (with a "← Back to Purple Desserts" bar and a Suspense-streamed Merchandise section), product pages, news and post pages, static pages (About, Contact, Privacy, Terms, Cookies), cart and checkout, confirmation page, wholesale enquiry form.

**Admin:** dashboard, brands, products (brand picked from a dropdown of existing brands), merchandise (same brand dropdown), posts, orders, walk-in sales, receipts, promos, wholesale enquiries, settings.

**Out of scope for V1:** customer accounts, bundles and gift boxes, scheduled sales, tiered wholesale pricing, multiple admins and roles, a CMS for characters and testimonials, quantity-based stock, courier integrations, customer order tracking, merch in the cart, checkout, orders, receipts or analytics, merch variants, sale prices, multiple images or product pages.

---

## 5. Architecture

### 5.1 Directory structure

```text
middleware.ts                      # Defence in depth only (not the main auth check)
vercel.json                        # Pins the function region (lhr1)
prisma/
└── schema.prisma                  # Project root, not under src/
scripts/                           # verify-rls.sh, test-concurrency.ts
src/
├── app/
│   ├── (storefront)/              # Public routes (ISR cached, Lighthouse 100 target)
│   │   ├── page.tsx               # Hub: Hero, Brands, Best Sellers (4 + expand), About, Wholesale, Testimonials, Posts
│   │   ├── loading.tsx            # Themed skeletons
│   │   ├── not-found.tsx          # Themed 404
│   │   ├── error.tsx              # Themed error page
│   │   ├── brands/[slug]/page.tsx # Themed brand page + static Dr. Jiggles section + Suspense-streamed Merchandise section
│   │   ├── products/[slug]/page.tsx # Product detail, variant picker, JSON-LD
│   │   ├── news/                  # /news and /news/[slug]
│   │   ├── checkout/              # Checkout + confirmation/[ref] (dynamic, no-store, noindex)
│   │   └── (static)/              # about, contact, privacy, terms, cookies
│   ├── admin/                     # Protected, dynamic, no-store, noindex
│   │   ├── login/page.tsx
│   │   └── (dashboard)/           # dashboard, brands, products, merch, posts, orders, walk-in, promos, enquiries, settings
│   ├── api/
│   │   ├── products/route.ts      # Cached, tagged list for "Browse all products"
│   │   ├── webhooks/paystack/route.ts # Signature check + idempotent payment confirmation
│   │   └── receipts/[id]/pdf/route.ts # Admin session OR signed token
│   ├── sitemap.ts
│   └── robots.ts
├── actions/                       # Server actions by domain: auth, uploads, brands, products, merch, posts, settings, promos, orders, walk-in, enquiries, checkout
├── components/
│   ├── storefront/                # CartDrawer, ProductCard, ThemeProvider, WholesaleForm, MerchSection (MerchShelf, MerchCard, MerchSkeleton)
│   └── admin/                     # ContrastColorPicker, WalkInForm, AnalyticsCharts, MerchForm
└── lib/
    ├── prisma.ts                  # Singleton Prisma client
    ├── supabase/                  # Server/client auth and storage helpers
    ├── auth.ts                    # requireAdmin()
    ├── paystack.ts                # Initialize, verify transaction, verify signature
    ├── orders.ts                  # markOrderPaid(), status transition map
    ├── cart.ts                    # Server actions: getCartDetails(), previewPromo() (rate-limited)
    ├── settings.ts                # Setting read/write + Zod schema for the socials Json field
    ├── time.ts                    # Africa/Lagos helpers (receipt year, day grouping)
    ├── notifications.ts           # Fire-and-forget admin emails via Resend
    ├── pricing.ts                 # Effective price, promo and total calculation
    ├── catalog.ts                 # Cached visibility helpers (brands, products, merch) returning plain DTOs
    ├── receipts.ts                # Receipt number generator and PDF builder
    ├── tokens.ts                  # Signed receipt-link tokens (HMAC)
    ├── ratelimit.ts               # Upstash limiter
    ├── contrast.ts                # WCAG AA luminance and contrast calculator
    └── revalidation.ts            # Central cache invalidation helpers
```

### 5.2 Environment and infrastructure

- **Prisma connections:** `DATABASE_URL` is the pooled Supabase connection (transaction pooler, `pgbouncer=true`) for the app. `DIRECT_URL` is the Supabase **session pooler** connection (port 5432, IPv4-compatible, user `postgres.<project-ref>`) used only for migrations. The `db.<ref>.supabase.co` host is IPv6-only and fails on IPv4-only networks.
- **Secrets:** the Supabase service-role key, Paystack secret key, receipt token secret and Resend key are server-only environment variables.
- **Timezone:** all business logic uses `Africa/Lagos` (receipt year, dashboard day grouping, displayed dates). Vercel servers run in UTC, so all date logic goes through one helper, `lib/time.ts` (for example `getLagosYear(date = new Date())` using `Intl.DateTimeFormat` with `timeZone: 'Africa/Lagos'`, or `date-fns-tz`). `lib/receipts.ts` must call it to pick the `ReceiptCounter` year. `new Date().getFullYear()` is never used for business logic. Dashboard day grouping in SQL: Prisma stores `DateTime` as a UTC `timestamp` without time zone, so Lagos day grouping in SQL must convert from UTC first: `("paidAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date`. Writing only `AT TIME ZONE 'Africa/Lagos'` would shift days by two hours. Unit-test the helper at 31 December 23:30 and 1 January 00:30 Lagos time.
- **Caching API:** Next.js 15 with `unstable_cache` and `revalidateTag`. Tags: `brands`, `products`, `merch`, `posts`, `settings`.
- **Images:** configure `next/image` remote patterns for the Supabase Storage domain.

### 5.3 Prisma schema

```prisma
enum OrderSource   { WEBSITE WALK_IN }
enum OrderStatus   { PENDING PAID PACKED SHIPPED DELIVERED CANCELLED REFUNDED }
enum PaymentMethod { PAYSTACK CASH TRANSFER POS }
enum PublishStatus { DRAFT PUBLISHED }
enum PromoType     { PERCENTAGE FIXED }
enum EnquiryStatus { NEW REPLIED }

model Brand {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique // Locked once published
  tagline     String
  story       String    @db.Text
  logoUrl     String
  cardImageUrl String?  // Hub brand card image; falls back to heroUrl
  heroUrl     String
  bgColor     String    // Hex
  accentColor String    // Hex
  textColor   String    // Calculated on the server on every save (#111111 or #FFFFFF)
  sortOrder   Int       @default(0)
  published   Boolean   @default(false)
  products    Product[]
  merch       Merch[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@index([published, sortOrder])
}

model Product {
  id           String        @id @default(cuid())
  brandId      String
  brand        Brand         @relation(fields: [brandId], references: [id], onDelete: Restrict)
  name         String
  slug         String        @unique // Locked once published
  description  String        @db.Text
  price        Int           // Kobo. Ignored for display when variants exist
  salePrice    Int?          // Kobo. Used only when the product has no variants
  images       String[]
  isBestSeller Boolean       @default(false)
  sortOrder    Int           @default(0)
  inStock      Boolean       @default(true)
  status       PublishStatus @default(DRAFT)
  variants     Variant[]
  orderItems   OrderItem[]
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  @@index([brandId, status])
  @@index([status, isBestSeller, sortOrder])
}

model Variant {
  id         String      @id @default(cuid())
  productId  String
  product    Product     @relation(fields: [productId], references: [id], onDelete: Cascade)
  label      String
  price      Int         // Kobo
  salePrice  Int?        // Kobo
  inStock    Boolean     @default(true)
  sortOrder  Int         @default(0)
  orderItems OrderItem[]

  @@index([productId])
}

model Merch {
  id          String        @id @default(cuid())
  brandId     String
  brand       Brand         @relation(fields: [brandId], references: [id], onDelete: Cascade)
  name        String
  description String        @db.Text
  price       Int           // Kobo. Entered as Naira by admin, stored as integer kobo
  imageUrl    String
  inStock     Boolean       @default(true)
  status      PublishStatus @default(DRAFT)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  @@index([brandId, status])
}

model Order {
  id              String         @id @default(cuid())
  receiptNo       String?        @unique // Null until PAID. Format PD-YYYY-NNNN
  source          OrderSource
  status          OrderStatus    @default(PENDING)
  customerName    String?        // Required by validation for WEBSITE orders
  customerEmail   String?        // Required by validation for WEBSITE orders (Paystack needs it)
  customerPhone   String?
  deliveryAddress String?
  deliveryState   String?
  subtotal        Int            // Kobo, after sale prices
  discount        Int            @default(0) // Kobo
  total           Int            // Kobo. subtotal - discount. This is what Paystack charges
  deliveryFee     Int            @default(0) // Kobo. Added by admin after the order; never part of the Paystack charge
  deliveryFeePaid Boolean        @default(false)
  amountPaid      Int?           // Kobo confirmed by Paystack (WEBSITE) or entered (WALK_IN)
  paymentMethod   PaymentMethod?
  paystackRef     String?        @unique // Generated when the PENDING order is created
  promoId         String?
  promo           Promo?         @relation(fields: [promoId], references: [id], onDelete: SetNull)
  promoCode       String?        // Snapshot of the code used
  needsAttention  Boolean        @default(false) // Amount mismatch, stock changed after payment, etc.
  notes           String?        @db.Text
  items           OrderItem[]
  paidAt          DateTime?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  @@index([status, createdAt])
  @@index([source, createdAt])
  @@index([paidAt])
}

model OrderItem {
  id            String   @id @default(cuid())
  orderId       String
  order         Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId     String?
  product       Product? @relation(fields: [productId], references: [id], onDelete: SetNull)
  variantId     String?
  variant       Variant? @relation(fields: [variantId], references: [id], onDelete: SetNull)
  nameSnapshot  String   // Item name plus variant label at purchase time
  priceSnapshot Int      // Kobo per unit at purchase time (effective price)
  quantity      Int

  @@index([orderId])
  @@index([productId])
}

model ReceiptCounter {
  year      Int @id
  lastValue Int @default(0)
}

model Promo {
  id         String    @id @default(cuid())
  code       String    @unique // Stored uppercase; lookups are uppercased
  type       PromoType
  value      Int       // PERCENTAGE: whole number 1-100 (10 = 10%). FIXED: kobo
  expiresAt  DateTime?
  usageLimit Int?
  usedCount  Int       @default(0)
  active     Boolean   @default(true)
  orders     Order[]
  createdAt  DateTime  @default(now())
}

model Post {
  id        String        @id @default(cuid())
  title     String
  slug      String        @unique // Locked once published
  category  String
  imageUrl  String?
  excerpt   String
  body      String        @db.Text
  status    PublishStatus @default(DRAFT)
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt
  publishedAt DateTime?   // Set when first published; shown as the post date

  @@index([status, publishedAt])
}

// Matches the wholesale form in the design: business name, email, city and state, message
model Enquiry {
  id           String        @id @default(cuid())
  businessName String
  email        String
  cityState    String
  phone        String?
  message      String        @db.Text
  status       EnquiryStatus @default(NEW)
  createdAt    DateTime      @default(now())
}

model Setting {
  id              String @id @default("global") // Seed one row
  businessName    String @default("Purple Desserts")
  contactEmail    String
  contactPhone    String
  address         String
  nafdacNumber    String @default("")
  socials         Json   // Validate with Zod: { instagram, tiktok, x, facebook, whatsapp }
  announcementBar String @default("")
  receiptFooter   String @default("")
  deliveryNote    String @default("") // Seeded in prisma/seed.ts with the default delivery note
}
```

**Setting.socials (Json).** Prisma types a `Json` column loosely (`JsonValue`), so never use it directly. `lib/settings.ts` defines one Zod schema for `{ instagram, tiktok, x, facebook, whatsapp }` (all optional strings). On read, run `socialsSchema.safeParse(setting.socials)` and fall back to empty values if it fails, so one bad row can't break the footer. On write, validate the form input with the same schema, then cast the result to `Prisma.InputJsonValue` when saving.

**Database security (required):** Supabase exposes every table in the `public` schema through its REST API using the public anon key. Prisma's connection bypasses row-level security, but the REST API does not. After every migration, **enable RLS on every table with no public policies**. That blocks the anon key completely while Prisma keeps working. Do the same check for Storage: the images bucket allows public read only, and writes happen only through server-issued signed upload URLs.

**Merch and RLS.** `Merch` is a table like any other. Its migration must enable RLS in the same migration that creates it, with no public policies: `ALTER TABLE "Merch" ENABLE ROW LEVEL SECURITY;`. `Merch.brand` uses `onDelete: Cascade` (merch has no orders and is deletable), unlike `Product.brand`, which is `Restrict`.

### 5.4 Business rules

**Visibility.** A product is publicly visible only if `product.status = PUBLISHED` **and** its brand has `published = true`. This applies everywhere: brand pages, best sellers, "Browse all", product URLs (404 otherwise), sitemap, JSON-LD and checkout validation. Brands and products with orders are never deleted. They are unpublished instead (`onDelete: Restrict` on brands).

**Effective price (per unit).**
- Product with variants: `variant.salePrice ?? variant.price`. The product card shows "From ₦X" using the lowest effective variant price.
- Product without variants: `product.salePrice ?? product.price`.

**Stock.** A product is out of stock if `product.inStock = false`, or if it has variants and every variant is out of stock. If only some variants are out, only those variants are disabled in the picker. Out-of-stock items cannot be added to the cart or checked out.

**Totals.**
- `subtotal` = sum of (effective price × quantity).
- `discount` for PERCENTAGE = `round(subtotal × value / 100)`. For FIXED = `value`. Always capped at `subtotal`, so the total is never negative.
- `total` = `subtotal − discount`. This is exactly what Paystack charges. It is never edited after the order leaves PENDING.
- `deliveryFee` is added by the admin afterwards and billed separately. The receipt shows it as its own line with a Paid or Unpaid label. Grand total on the receipt = `total + deliveryFee`.

**Promos.** Codes are case-insensitive (stored uppercase). Validation at checkout checks: active, not expired, `usedCount < usageLimit`. `usedCount` only increments when payment is confirmed. Because several customers can hold pending orders with the same code, a small overshoot of the limit is accepted: an already-paid order is always honoured. Promos are deactivated, never deleted.

**Order status transitions (enforced on the server).**

| From | Allowed next |
|---|---|
| PENDING | PAID (webhook or Paystack verify only), CANCELLED |
| PAID | PACKED, CANCELLED, REFUNDED |
| PACKED | SHIPPED, CANCELLED, REFUNDED |
| SHIPPED | DELIVERED, REFUNDED |
| DELIVERED | REFUNDED |
| CANCELLED, REFUNDED | none |

Walk-in orders are created as PAID and can only move to CANCELLED or REFUNDED (void). The admin cannot manually set a website order to PAID. Use the "Verify with Paystack" button instead.

**No hard deletes of orders.** To undo a mistaken sale, mark it CANCELLED or REFUNDED. The receipt keeps its number and shows VOID or REFUNDED, so the sequence stays unbroken. REFUNDED is a record only. The actual money refund is done in the Paystack dashboard.

**Dashboard definitions.**
- Revenue = sum of `total` for orders with status PAID, PACKED, SHIPPED or DELIVERED, plus `deliveryFee` where `deliveryFeePaid` is true. CANCELLED, REFUNDED and PENDING are excluded.
- Days are grouped in `Africa/Lagos` time. Website and walk-in sales can be filtered separately.
- Stock is an in/out toggle, so the dashboard shows an out-of-stock list only. There is no "low stock" because quantities are not tracked in V1.
- Stored values are 32-bit integers (about ₦21.4 million per value, fine per order). Total revenue can pass that, so compute sums in SQL as bigint or confirm Prisma's `_sum` handles it before relying on it.

**Cart.** The browser cart stores only `productId`, `variantId` and quantity, never prices. Prices, stock and visibility are fetched fresh for display and re-checked on the server at checkout. Items that were removed or unpublished are dropped with a notice.
- **Hydration:** when the cart drawer opens, and again on the checkout page, the client calls the server action `getCartDetails(lines)` in `lib/cart.ts`. It re-reads each line from Postgres through the visibility helpers and returns current name, image, effective price, stock state and a status per line (ok, out of stock, removed). Cap the number of lines (for example 50) and validate with Zod.
- **Promo preview:** the checkout promo field calls the server action `previewPromo(code, lines)`, which is rate-limited by IP and returns the discount for display only. It never writes anything. Flow A recalculates the real discount.
- The cart is validated through these server actions, not a public API route. `GET /api/products` is only for "Browse all".

**Slugs.** Slugs are editable while a brand, product or post is a draft and locked once published, so URLs and SEO don't break.

**Best sellers.** Shows up to four products flagged `isBestSeller`, ordered by `sortOrder`. "Browse all products" loads all visible products from the cached `/api/products` route on first click, then keeps them in memory.

**Merchandise.**
- **Visibility.** A merch item is publicly visible only if `merch.status = PUBLISHED` **and** its parent `brand.published = true`. It is used only on `/brands/[slug]`: no merch page, sitemap entry, JSON-LD, "Browse all" entry or cart line.
- **Not an order item.** Merch does not use the cart, `Order`, `OrderItem`, pricing, receipts or the dashboard. "Buy" links to a prefilled WhatsApp chat built by `buildWhatsAppLink` in `lib/settings.ts`, falling back to `/contact` when no WhatsApp number is set. Selling merch through the cart and Paystack would be a new scope decision.
- **Price.** Integer kobo. The admin types naira in `MoneyInput`, the client converts with `toKobo`, and the server accepts only an integer from 1 to 2147483647 after Zod parsing.
- **Stock.** `inStock = false` keeps the card visible, shows "Out of stock" and disables Buy.
- **Deletion.** Merch can be deleted (no orders reference it). Deleting a brand cascades to its merch. Brand deletion is still blocked while the brand has products.
- **Cache.** `getVisibleMerchByBrand(brandId)` in `lib/catalog.ts` uses `unstable_cache` with tag `merch`, filters by `status = PUBLISHED` and `brand.published = true`, orders by `createdAt` then `id`, and returns plain DTOs (dates as ISO strings). Every merch write calls `revalidateMerch()`. Every brand save or delete also revalidates `merch` through `revalidateCatalog()` (brands + products + merch).
- **Empty state.** "No merchandise available for this brand currently."

### 5.5 Critical flows

**A. Checkout initiation (server action)**
1. Validate with Zod (name, email, phone, address, state) and rate-limit by IP.
2. Re-fetch every cart line and the promo from Postgres. Never trust client prices.
3. Check visibility and stock rules, then calculate `subtotal`, `discount` and `total` in kobo.
4. Generate a unique `paystackRef` (`PSK_${crypto.randomUUID()}`).
5. Insert the `Order` (PENDING, WEBSITE, `receiptNo` null, `paystackRef`, `promoCode`) with `OrderItem` snapshots.
6. Call Paystack `/transaction/initialize` with `reference`, `amount: total` (kobo), `currency: NGN`, `callback_url` (the confirmation page) and `metadata.orderId`. Redirect the customer to `authorization_url`.

**B. Payment confirmation: one shared function, `markOrderPaid(paystackRef)`**

Called by both the webhook and the confirmation-page fallback, so both paths behave identically.

1. Verify the transaction: status is `success`, currency is `NGN`, and the paid amount equals `order.total`. If the amount does not match, do **not** mark the order paid. Set `needsAttention = true`, add a note, and stop (the webhook still returns 200 so Paystack stops retrying).
2. Open one `prisma.$transaction`:
   1. **Claim the order atomically:** `updateMany` where `paystackRef` matches **and** `status = PENDING`, setting `status = PAID`, `paidAt` and `amountPaid`. If the count is 0, another request already processed it, so return success without doing anything else. This replaces any check done before the transaction, which would let two simultaneous deliveries both pass.
   2. **Next receipt number:** a single atomic upsert on `ReceiptCounter` for the current year in `Africa/Lagos` time (raw SQL `INSERT ... ON CONFLICT (year) DO UPDATE SET "lastValue" = "lastValue" + 1 RETURNING`). Format as `PD-${year}-${String(lastValue).padStart(4, '0')}` and save it on the order.
   3. If the order has a promo, increment `Promo.usedCount` by 1.
   4. Re-check stock. If any item went out of stock since checkout, keep the order PAID (the money was taken) but set `needsAttention = true` with a note.
3. After the transaction, inside Next's `after()`, send the Resend receipt email to the customer and an admin alert email to `Setting.contactEmail`, so neither delays the webhook response. Only the call that actually claimed the order sends them, so a replayed webhook sends nothing. A failed email is logged and the receipt can be resent from the admin. The admin alert is fire-and-forget and never blocks or fails the order.
4. If the transaction itself throws, the webhook returns 500 so Paystack retries.

**Webhook route (`POST /api/webhooks/paystack`).** Read the raw body with `req.text()`, verify the `x-paystack-signature` header (HMAC SHA-512 with the secret key), ignore any event other than `charge.success`, then call `markOrderPaid`.

**Confirmation page (`/checkout/confirmation/[ref]`).**
- Dynamic, `no-store`, `noindex`.
- Reads the order by `paystackRef`. If still PENDING, the page polls for up to 15 seconds.
- If it is still PENDING after that, the server calls Paystack's verify endpoint and runs `markOrderPaid`. This covers a delayed or failed webhook, so a paid customer is never stuck on a pending order.

**C. Walk-in sales (server action)**
1. `requireAdmin()`.
2. Validate product lines or custom lines, quantities, discount and payment method (CASH, TRANSFER or POS).
3. In one `prisma.$transaction`: get the next receipt number (same atomic counter as above) and create the order as WALK_IN, PAID, with `receiptNo`, `paidAt` and `amountPaid`.
4. Return the receipt view with PDF download and an optional email.

**D. Receipt PDF access.** `/api/receipts/[id]/pdf` accepts either the admin session or a signed token (HMAC over the order id plus expiry, 90 days). Emailed links carry the token, so customers can download without an account. Resending the email issues a fresh token.

**E. Admin order edits.** The admin can change status (per the transition table), notes and `deliveryFee` / `deliveryFeePaid`. Items, subtotal, discount and total are read-only once the order is no longer PENDING.

**F. Pending orders.** The default orders list hides PENDING website orders. An "Awaiting payment" tab shows them with a "Verify with Paystack" button. They are never auto-deleted, because a customer can still pay late.

**G. Wholesale enquiry (server action).** Validate with Zod (business name, email, city and state, message), check the honeypot field, rate-limit by IP, then insert an `Enquiry` with status NEW. Inside `after()`, send the admin alert email to `Setting.contactEmail` (fire-and-forget, failures only logged).

**H. Merch mutation (`src/actions/merch.ts`: `createMerch`, `updateMerch`, `deleteMerch`).** `requireAdmin()` → Zod parse on the server (`brandId`, `name`, `description`, `price` as integer kobo, `imageUrl` under the Supabase public `media` path, `inStock`, `status`) → Prisma write (an unknown brand returns a field error, not a throw) → `revalidateMerch()` from `lib/revalidation.ts` only after a successful write → return `{ ok, ... }`. Merch can be deleted.

**I. Brand page merchandise stream (`/brands/[slug]`).** The page awaits `params`, loads the brand through the cached visibility helper and renders the brand, story and product grid first. Below them, a `Merchandise` section wraps the async server component `MerchShelf` in `<Suspense fallback={<MerchSkeleton />}>`. `MerchShelf` reads `getVisibleMerchByBrand(brand.id)` and the cached settings and renders cards or the empty-state text. The page stays static (ISR): no `cookies()`, `headers()`, `searchParams`, `force-dynamic` or `experimental.ppr`. On a statically generated page the boundary resolves at generation time, so the CDN serves complete HTML; the skeleton shows wherever the render does stream. Do not make the page dynamic to force it to appear.

### 5.6 Caching and ISR

- Public pages (`/`, `/brands/[slug]`, `/products/[slug]`, `/news`) are cached and tagged `brands`, `products`, `merch`, `posts`, `settings`.
- Every admin mutation (brand, product, merch, post or settings save or delete, and stock toggles) calls `revalidateTag(...)` for the affected tags, so changes show immediately.
- Never cached: admin routes, checkout, the confirmation page and all API routes except the tagged products list.
- Stock shown on cached pages can lag briefly, which is fine because stock and prices are re-validated on the server at checkout.
- The `merch` tag covers `getVisibleMerchByBrand`. Brand mutations also invalidate it (`revalidateCatalog()` = brands + products + merch), so unpublishing a brand hides its merch immediately.

### 5.7 Security

- **Admin auth:** Supabase Auth with public sign-up disabled and one allowed admin user id in an environment variable. `requireAdmin()` verifies `supabase.auth.getUser()` against that id. Call it in **every** server action, route handler and server component that reads or writes admin data. Middleware is an extra layer only, never the sole check.
- **Login hardening:** use Supabase's built-in auth rate limits and add the Upstash limiter on the login attempt path. Use a strong password.
- **Rate limiting:** Upstash Redis on checkout initiation, promo validation, wholesale enquiries and admin login. Do **not** use in-memory limiters, because each serverless instance has its own memory and the limit would not hold. Add a honeypot field to the enquiry form.
- **Database:** RLS enabled with no public policies on every table, `Merch` included (see 5.3). Service-role key never reaches the browser.
- **Uploads:** only through server actions that call `requireAdmin()` and issue signed upload URLs.
- **Headers (`next.config.ts`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and a strict CSP allowing Supabase Storage images. Because checkout uses Paystack's redirect URL, no Paystack script is loaded on the site.
- **Validation:** Zod on every server action and API route.
- **Privacy:** customer data (names, emails, phones, addresses) is personal data. The privacy policy page should state what is collected and why, in line with the Nigeria Data Protection Act.

### 5.8 Performance, accessibility and SEO

- ISR with on-demand revalidation, `next/image` (explicit sizes, WebP/AVIF, priority only for the hero), `next/font` for Baloo, Poppins and Nunito (only the weights used).
- The "Browse all" list loads on first click and is cached.
- Brand colours are validated on the server with `contrast.ts`, so a bypassed client check cannot save an inaccessible pairing. Visible focus states, semantic landmarks, labelled fields, alt text and `prefers-reduced-motion` support for the glowing link.
- Per-page metadata and Open Graph images, `sitemap.ts`, `robots.ts` (disallow admin and checkout), Product JSON-LD.
- Test scores on a deployed Vercel build, not localhost. Preview deployments send `noindex`, so the SEO category can only be scored on a production deployment.

---

## 6. Environment variables

`DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_USER_ID`, `PAYSTACK_SECRET_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RECEIPT_TOKEN_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_SITE_URL`.

---

## 7. Build order (suggested)

1. Project setup, Tailwind theme from the brand guide, fonts, Prisma schema (including `Merch`), RLS migration (including `Merch`), Supabase Auth and `requireAdmin()`.
2. Admin: brands, products (with variants), merch (built next to products), posts, settings.
3. Storefront: hub, brand pages (with the streamed Merchandise section), product pages, news, static pages, themed loading/not-found/error pages.
4. Cart, checkout, Paystack initialization, `markOrderPaid`, webhook, confirmation page.
5. Receipts: counter, PDF, email, signed links.
6. Admin: orders, walk-in sales, promos, enquiries.
7. Dashboard analytics.
8. SEO, accessibility and Lighthouse pass, security headers, final testing with Paystack test keys.

---

## 8. Decisions closed before coding

- **Next.js version:** Next.js 15 with `unstable_cache` and `revalidateTag`.
- **Admin notifications:** included in V1. A fire-and-forget Resend email to `Setting.contactEmail` when an order becomes PAID or a wholesale enquiry is created, sent inside `after()`.
- **Careers link:** points to `/contact` in V1.
- **Checkout delivery note:** seeded default is "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed." and stays editable in admin.
- **Brand merchandise:** a separate `Merch` model, shown only on brand pages. "Buy" is a prefilled WhatsApp link, not the cart or Paystack, in V1.

**Still open (does not block coding):** whether walk-in sales will ever carry a delivery fee. The schema allows it, so no change is needed either way.

---

## 9. Review log: issues found in the original architecture and how they are fixed

| # | Issue | Fix in this document |
|---|---|---|
| 1 | Supabase tables are readable and writable through the public anon key unless RLS is on. Prisma bypasses RLS, so nothing would have warned you. | RLS enabled on every table, no public policies (5.3, 5.7) |
| 2 | Webhook idempotency check ran before the transaction, so two simultaneous deliveries could both pass and double-assign receipt numbers and promo counts. | Atomic claim with `updateMany ... status = PENDING` inside the transaction (5.5 B) |
| 3 | If the webhook never arrived, a paid order stayed PENDING. | Confirmation-page fallback verifies with Paystack using the same `markOrderPaid` function |
| 4 | Receipt year used server time (UTC), so sales near midnight on 31 December could get the wrong year. | `Africa/Lagos` timezone throughout |
| 5 | Concurrent first-of-year counter inserts could collide. | Single atomic `INSERT ... ON CONFLICT ... RETURNING` |
| 6 | Delivery fee edits could change `total` after Paystack was charged, breaking the amount check. | `total` is fixed at checkout; delivery fee is separate with its own paid flag |
| 7 | In-memory rate limiting does nothing on serverless. | Upstash Redis only |
| 8 | Admin protection was described for server actions only. | `requireAdmin()` on all actions, route handlers and server components |
| 9 | Receipt PDFs needed auth, but customers have no accounts. | Signed, expiring token links |
| 10 | Products of an unpublished brand would still show in "Browse all" and by URL. | Visibility rule requires both product and brand to be published |
| 11 | Variants had no sale price; promo `value` comment was ambiguous (basis points vs percent); the Enquiry model did not match the design's form fields. | Added `Variant.salePrice`, percentage defined as 1-100, Enquiry matches the form |
| 12 | Stock or promo limit could change between checkout and payment. | Paid orders are always honoured and flagged `needsAttention` where relevant |
| 13 | Orders could be hard-deleted or moved to any status. | No hard deletes, enforced transition table, void via status |
| 14 | Payment method was a free-text string; no `promoCode` snapshot; no indexes. | `PaymentMethod` enum, `promoCode` field, indexes on hot queries |
| 15 | Missing files: themed pages, sitemap, robots, products API for "Browse all", signed-token and ordering helpers. | Added to the directory structure |
| 16 | Revenue could pass the 32-bit integer range and the dashboard did not define what counts as revenue. | Defined revenue statuses and a bigint note |
| 17 | `prisma/` was shown under `src/`. | Moved to the project root |
| 18 | `Post` had no date field, but the design shows a date on every post card. The hub brand card and the brand page hero use different images. | Added `Post.publishedAt` and optional `Brand.cardImageUrl` |
| 19 | The MVP dashboard listed "low/out-of-stock", but stock has no quantities. | Dashboard shows an out-of-stock list only |
| 20 | `Brand.slug` and `Post.slug` were missing the "Locked once published" comment that `Product.slug` had. | Comment added to all three slug fields (5.3) |
| 21 | The cart rule said prices are fetched fresh, but no action or endpoint was listed for it. | Server actions `getCartDetails` and `previewPromo` in `lib/cart.ts` (5.4, 5.1) |
| 22 | The scope file still said "low/out-of-stock" and "Paystack loaded only at checkout", and listed fewer fields than the schema. | `purple-desserts-mvp-v1-scope.md` aligned with this document |
| 23 | Open items (Next.js version, admin emails, Careers link, delivery note wording) were undecided. | Next.js 15 locked, admin alert emails added (5.5 B and G), Careers points to `/contact`, default delivery note seeded (section 3) |
| 24 | `Setting.socials` is a loosely typed Prisma `Json` field. | Zod schema with safe parse on read and a typed cast on write (5.3) |
| 25 | Lagos time had no single implementation point. | One `lib/time.ts` helper used by the receipt counter and dashboard (5.2) |
| 26 | The tree lacked `src/actions/`, `scripts/` and `vercel.json`. `DIRECT_URL` pointed at an IPv6-only host. The Lagos SQL expression would shift days. Theme pairing rule was ambiguous. | Tree updated; session pooler for migrations; corrected `AT TIME ZONE` expression; explicit theme rule (section 3) |
| 27 | No home for brand merchandise. | `Merch` model with RLS from day one, tag `merch`, cached helper in `lib/catalog.ts`, `/admin/merch` CRUD, Suspense-streamed brand page section (5.3, 5.4, 5.5 H and I, 5.6). `lib/catalog.ts` added to the directory tree. |
