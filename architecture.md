# System Architecture: Purple Desserts MVP V1

This architecture implements `purple-desserts-mvp-v1-scope.md`. It is the reviewed version of the original architecture draft, corrected so that every MVP feature has a home in the structure, data model and flows. Section 2 maps the MVP to the architecture. Section 11 lists every change made to the original.

**Stack:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, Supabase (Auth, Postgres, Storage), Prisma, Paystack (redirect flow), Resend, Recharts, Upstash Redis (rate limiting), Vercel. **Next.js 15 (stable) is locked.**

---

## 1. Principles

- **The server is the source of truth.** Prices, stock, visibility and promos are always re-read from the database at checkout. The browser cart holds only product ids, variant ids and quantities.
- **Money is integer kobo.** Naira only.
- **Public pages are static and cached.** Admin edits invalidate cache tags immediately. Admin, checkout and confirmation pages are never cached.
- **Payment confirmation has one code path.** The webhook and the confirmation-page fallback both call the same idempotent function.
- **Nothing that touches money is hard-deleted.** Orders are voided by status, and receipt numbers are never reused.

---

## 2. MVP coverage map

| MVP feature | Where it lives |
|---|---|
| Hub: brands section from the database | `(storefront)/page.tsx`, `Brand` (published, ordered by `sortOrder`), tag `brands` |
| Best sellers (4) + "Browse all products" toggle | `page.tsx` + `components/storefront/BestSellers`, `GET /api/products` (cached, tag `products`) |
| Latest posts on the hub | `Post` (published, newest first by `publishedAt`), tag `posts` |
| Wholesale enquiry form | `WholesaleForm` → server action → `Enquiry` (honeypot + rate limit) |
| Footer contacts, socials, NAFDAC number | `Setting`, tag `settings` |
| Brand pages with back bar, products, themed | `brands/[slug]/page.tsx`, `ThemeProvider` reading `Brand` colours |
| Merchandise section on brand pages (Suspense-streamed, empty-state text) | `components/storefront/MerchSection.tsx` (`MerchShelf`, `MerchSkeleton`), `getVisibleMerchByBrand` in `lib/catalog.ts`, tag `merch`, rule 6.18, flow 7.8 |
| New brands appear automatically (hub, page, product form dropdown) | Brands are read from the database everywhere, no hardcoded list |
| Product page, optional variants, JSON-LD | `products/[slug]/page.tsx`, `Variant` |
| News and posts | `news/`, `Post` |
| Cart, guest checkout, promo field | `CartDrawer`, `checkout/`, flow 7.1, `pricing.ts`, cart server actions in `lib/cart.ts` (rule 6.9) |
| Paystack payment, confirmation, receipt email | Flows 7.1 and 7.2, `orders.ts` (`markOrderPaid`), Resend |
| Delivery note at checkout | `Setting.deliveryNote` (seeded with a default, editable in admin) |
| Admin alert emails (order paid, new enquiry) | `lib/notifications.ts`, called inside `after()` from flows 7.2 and 7.6 |
| Out-of-stock handling (product and variants) | Rule 6.3, enforced in the cart UI and again at checkout |
| Themed loading, not-found and error pages | `loading.tsx`, `not-found.tsx`, `error.tsx` |
| Admin login (one account) | `admin/login`, `lib/auth.ts` |
| Dashboard | `admin/(dashboard)/dashboard`, definitions in 6.8 |
| Brands, products, posts, settings CRUD | `admin/(dashboard)/*` server actions |
| Merchandise CRUD (`/admin/merch`) | `admin/(dashboard)/merch`, `actions/merch.ts`, `Merch`, flow 7.7 |
| Orders list, detail, status, delivery fee | `admin/(dashboard)/orders`, transition table 6.6 |
| Walk-in sales and receipts | `admin/(dashboard)/walk-in`, flow 7.3 |
| Receipt PDF and email resend | `api/receipts/[id]/pdf`, flow 7.4, `resendReceipt` action |
| Promos | `admin/(dashboard)/promos`, `Promo`, rule 6.5 |
| Wholesale enquiries inbox | `admin/(dashboard)/enquiries`, `Enquiry` |
| Lighthouse 100, SEO, accessibility | Sections 8 and 10 |

---

## 3. Directory structure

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
│   └── robots.ts                  # Disallow /admin, /checkout
├── actions/                       # Server actions by domain: auth, uploads, brands, products, merch, posts, settings, promos, orders, walk-in, enquiries, checkout
├── components/
│   ├── storefront/                # CartDrawer, ProductCard, BestSellers, ThemeProvider, WholesaleForm, MerchSection (MerchShelf, MerchCard, MerchSkeleton)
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
    ├── receipts.ts                # Receipt number generator and PDF builder (e.g. @react-pdf/renderer)
    ├── tokens.ts                  # Signed receipt-link tokens (HMAC)
    ├── ratelimit.ts               # Upstash limiter
    ├── contrast.ts                # WCAG AA luminance and contrast calculator
    └── revalidation.ts            # Central cache invalidation helpers
```

---

## 4. Infrastructure and environment

- **Prisma connections:** `DATABASE_URL` is the pooled Supabase connection (transaction pooler, `pgbouncer=true`) for the running app. `DIRECT_URL` is the Supabase **session pooler** connection (port 5432, IPv4-compatible, user `postgres.<project-ref>`) used only for migrations. The `db.<ref>.supabase.co` host is IPv6-only and fails on IPv4-only networks.
- **Timezone:** all business logic uses `Africa/Lagos` (receipt year, dashboard day grouping, displayed dates). Vercel servers run in UTC.
- **Next.js version:** Next.js 15 (latest stable). It has the widest compatibility with `@react-pdf/renderer`, Prisma and the Supabase SSR helpers. Do not use Next 16 in V1.
- **Caching API:** `unstable_cache` with `revalidateTag`. Tags: `brands`, `products`, `merch`, `posts`, `settings`.
- **Images:** configure `next/image` remote patterns for the Supabase Storage domain.
- **Environment variables:** `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_USER_ID`, `PAYSTACK_SECRET_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RECEIPT_TOKEN_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_SITE_URL`. Secret keys are server-only.

---

## 5. Database schema (`prisma/schema.prisma`)

```prisma
enum OrderSource   { WEBSITE WALK_IN }
enum OrderStatus   { PENDING PAID PACKED SHIPPED DELIVERED CANCELLED REFUNDED }
enum PaymentMethod { PAYSTACK CASH TRANSFER POS }
enum PublishStatus { DRAFT PUBLISHED }
enum PromoType     { PERCENTAGE FIXED }
enum EnquiryStatus { NEW REPLIED }

model Brand {
  id           String    @id @default(cuid())
  name         String
  slug         String    @unique // Locked once published
  tagline      String
  story        String    @db.Text
  logoUrl      String
  cardImageUrl String?   // Image on the hub brand card; falls back to heroUrl
  heroUrl      String
  bgColor      String    // Hex
  accentColor  String    // Hex
  textColor    String    // Calculated on the server on every save (#111111 or #FFFFFF)
  sortOrder    Int       @default(0)
  published    Boolean   @default(false)
  products     Product[]
  merch        Merch[]
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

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
  amountPaid      Int?           // Kobo confirmed by Paystack (WEBSITE) or recorded (WALK_IN)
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
  productId     String?  // Null for custom walk-in lines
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
  id          String        @id @default(cuid())
  title       String
  slug        String        @unique // Locked once published
  category    String        // e.g. New Launch, Behind the Scenes, In the Press
  imageUrl    String?
  excerpt     String
  body        String        @db.Text
  status      PublishStatus @default(DRAFT)
  publishedAt DateTime?     // Set when first published; shown as the post date
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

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
  deliveryNote    String @default("") // Seeded in prisma/seed.ts (see section 6.13)
}
```

**Database security (required).** Supabase exposes every table in the `public` schema through its REST API using the public anon key. Prisma's direct connection bypasses row-level security, but the REST API does not. After every migration, **enable RLS on every table with no public policies**. That blocks the anon key completely while Prisma keeps working. For Storage, the images bucket allows public read only. Writes happen only through server-issued signed upload URLs.

**Merch and RLS.** `Merch` is a table like any other. Its migration must enable RLS in the same migration that creates it, with no public policies: `ALTER TABLE "Merch" ENABLE ROW LEVEL SECURITY;`. `Merch.brand` uses `onDelete: Cascade` (merch has no orders and is deletable), unlike `Product.brand`, which is `Restrict`.

---

## 6. Business rules

**6.1 Visibility.** A product is publicly visible only if `product.status = PUBLISHED` **and** its brand has `published = true`. This applies to brand pages, best sellers, "Browse all", product URLs (404 otherwise), the sitemap, JSON-LD and checkout validation. Brands and products with orders are never deleted. They are unpublished instead (`onDelete: Restrict` on brands). Posts are public only when `status = PUBLISHED`.

**6.2 Effective price (per unit).**
- Product with variants: `variant.salePrice ?? variant.price`. The product card shows "From ₦X" using the lowest effective variant price.
- Product without variants: `product.salePrice ?? product.price`.

**6.3 Stock.** A product is out of stock if `product.inStock = false`, or if it has variants and every variant is out of stock. If only some variants are out, only those variants are disabled in the picker. Out-of-stock items cannot be added to the cart or checked out.

**6.4 Totals.**
- `subtotal` = sum of (effective price × quantity).
- `discount` for PERCENTAGE = `round(subtotal × value / 100)`. For FIXED = `value`. Always capped at `subtotal`.
- `total` = `subtotal − discount`. This is exactly what Paystack charges. It is never edited after the order leaves PENDING.
- `deliveryFee` is added by the admin afterwards and billed separately. The receipt shows it as its own line with a Paid or Unpaid label. Grand total on the receipt = `total + deliveryFee`.

**6.5 Promos.** Codes are case-insensitive (stored uppercase). Checkout validation checks: active, not expired, `usedCount < usageLimit`. `usedCount` increments only when payment is confirmed. Several customers can hold pending orders with the same code, so a small overshoot of the limit is accepted and an already-paid order is always honoured. Promos are deactivated, never deleted.

**6.6 Order status transitions (enforced on the server).**

| From | Allowed next |
|---|---|
| PENDING | PAID (webhook or Paystack verify only), CANCELLED |
| PAID | PACKED, CANCELLED, REFUNDED |
| PACKED | SHIPPED, CANCELLED, REFUNDED |
| SHIPPED | DELIVERED, REFUNDED |
| DELIVERED | REFUNDED |
| CANCELLED, REFUNDED | none |

Walk-in orders are created as PAID and can only move to CANCELLED or REFUNDED (void). The admin cannot manually set a website order to PAID. Use the "Verify with Paystack" button instead.

**6.7 No hard deletes of orders.** To undo a mistaken sale, mark it CANCELLED or REFUNDED. The receipt keeps its number and shows VOID or REFUNDED, so the sequence stays unbroken. REFUNDED is a record only. The money is refunded in the Paystack dashboard.

**6.8 Dashboard definitions.**
- Revenue = sum of `total` for orders with status PAID, PACKED, SHIPPED or DELIVERED, plus `deliveryFee` where `deliveryFeePaid` is true. CANCELLED, REFUNDED and PENDING are excluded.
- Days are grouped in `Africa/Lagos` time. Website and walk-in sales can be filtered separately.
- Stock is an in/out toggle, so the dashboard shows an **out-of-stock list** (products that are out of stock under rule 6.3). There is no "low stock" because quantities are not tracked in V1.
- Stored values are 32-bit integers (about ₦21.4 million per value, fine per order). Total revenue can pass that, so compute sums in SQL as bigint, or confirm Prisma's `_sum` handles it before relying on it.

**6.9 Cart.** The browser cart stores only `productId`, `variantId` and quantity. Prices, stock and visibility are fetched fresh for display and re-checked on the server at checkout. Items that were removed or unpublished are dropped with a notice.

  - **Hydration:** when the cart drawer opens, and again on the checkout page, the client calls the server action `getCartDetails(lines)` in `lib/cart.ts`. It re-reads each line from Postgres through the visibility helpers and returns current name, image, effective price, stock state and a status per line (ok, out of stock, removed). Cap the number of lines (for example 50) and validate with Zod.
  - **Promo preview:** the checkout promo field calls the server action `previewPromo(code, lines)`, which is rate-limited by IP and returns the discount for display only. It never writes anything. Flow 7.1 recalculates the real discount.
  - The cart is validated through these server actions, not through a public API route, so nothing extra is cached or exposed. `GET /api/products` is only for "Browse all".

**6.10 Slugs.** Editable while a brand, product or post is a draft, locked once published, so URLs and SEO don't break.

**6.11 Best sellers.** Up to four visible products flagged `isBestSeller`, ordered by `sortOrder`. "Browse all products" loads all visible products from `/api/products` on first click and keeps them in memory. The expand and collapse happens in place with no page change.

**6.12 Brand themes.** The admin picks `bgColor` and `accentColor`. The server calculates `textColor` on every save and rejects any pairing below WCAG AA (4.5:1). The client-side picker warns first, but the server check is the one that counts.

**Theme rule (G20).** `textColor` is whichever of `#111111` or `#FFFFFF` has the higher contrast with `bgColor`, and must reach 4.5:1 on `bgColor`. The text colour used on accent surfaces (computed the same way from `accentColor`, not stored) must reach 4.5:1 on `accentColor`. `accentColor` against `bgColor` must reach 3:1 (non-text UI contrast). The accent is used only for surfaces such as buttons, badges, bands and borders, never as a text colour.

**6.13 Default delivery note.** `prisma/seed.ts` seeds `Setting.deliveryNote` with: "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed." The admin can edit it in Settings. It shows at checkout and in the order summary.

**6.14 Admin notifications.** When an order becomes PAID (flow 7.2) or a wholesale enquiry is created (flow 7.6), `lib/notifications.ts` sends a short Resend email to `Setting.contactEmail`. It runs inside `after()`, is not awaited by the main flow, and a failure is only logged. The notification never blocks or fails the order or the enquiry.

**6.15 Footer links.** The design's Careers link points to `/contact` in V1. There is no Careers page, so there is no dead link.

**6.16 Json fields.** Prisma types a `Json` column loosely (`JsonValue`), so never use it directly. `lib/settings.ts` defines one Zod schema for `{ instagram, tiktok, x, facebook, whatsapp }` (all optional strings). On read, run `socialsSchema.safeParse(setting.socials)` and fall back to empty values if it fails, so one bad row can't break the footer. On write, validate the form input with the same schema, then cast the result to `Prisma.InputJsonValue` when saving.

**6.17 Time.** Vercel runs in UTC, but business rules use `Africa/Lagos`. All date logic goes through one helper, `lib/time.ts` (for example `getLagosYear(date = new Date())` using `Intl.DateTimeFormat` with `timeZone: 'Africa/Lagos'`, or `date-fns-tz`). `lib/receipts.ts` must call it to pick the `ReceiptCounter` year. `new Date().getFullYear()` is never used for business logic. Dashboard day grouping in SQL: Prisma stores `DateTime` as a UTC `timestamp` without time zone, so Lagos day grouping in SQL must convert from UTC first: `("paidAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date`. Writing only `AT TIME ZONE 'Africa/Lagos'` would shift days by two hours. Unit-test the helper at 31 December 23:30 and 1 January 00:30 Lagos time.

**6.18 Merchandise.**
- **Visibility.** A merch item is publicly visible only if `merch.status = PUBLISHED` **and** its parent `brand.published = true` (same hierarchical rule as 6.1). It is used only on `/brands/[slug]`. There is no merch page, sitemap entry, JSON-LD, "Browse all" entry or cart line.
- **Not an order item.** Merch does not use the cart, `Order`, `OrderItem`, `pricing.ts`, receipts or the dashboard. The "Buy" button is a link to a prefilled WhatsApp chat built by `buildWhatsAppLink` in `lib/settings.ts`, falling back to `/contact` when no WhatsApp number is set. If merch is ever bought through the cart and Paystack, that is a new scope decision (it needs `OrderItem` and checkout changes).
- **Price.** Integer kobo, like every price. The admin types naira in `MoneyInput`, the client converts with `toKobo`, and the server accepts only an integer from 1 to 2147483647 after Zod parsing. Display uses `formatNaira`.
- **Stock.** `inStock = false` keeps the card visible, shows "Out of stock" and disables the Buy button.
- **Deletion.** Merch can be deleted because no order references it. Deleting a brand cascades to its merch (`onDelete: Cascade`). Brand deletion is still blocked while the brand has products (G14).
- **Cache.** Cached helpers live in `lib/catalog.ts` and use tag `merch`. `getVisibleMerchByBrand(brandId)` filters by `status = PUBLISHED` and `brand.published = true` in one query, orders by `createdAt` ascending then `id`, and returns JSON-serialisable DTOs (dates as ISO strings). The cache key includes the `brandId`. Every merch write calls `revalidateMerch()`. Every brand save or delete also revalidates `merch` (through `revalidateCatalog()`), because `brand.published` decides merch visibility.
- **Empty state.** If a brand has no visible merch, the section shows exactly: "No merchandise available for this brand currently."

---

## 7. Critical flows

### 7.1 Checkout initiation (server action)

1. Validate with Zod (name, email, phone, address, state) and rate-limit by IP.
2. Re-fetch every cart line and the promo from Postgres. Never trust client prices.
3. Check visibility and stock (rules 6.1 and 6.3), then calculate `subtotal`, `discount` and `total` in kobo.
4. Generate a unique `paystackRef` (`PSK_${crypto.randomUUID()}`).
5. Insert the `Order` (PENDING, WEBSITE, `receiptNo` null, `paystackRef`, `promoCode`) with `OrderItem` snapshots.
6. Call Paystack `/transaction/initialize` with `reference`, `amount: total` (kobo), `currency: NGN`, `callback_url` (the confirmation page) and `metadata.orderId`. Redirect the customer to `authorization_url`. No Paystack script is loaded on the site.

### 7.2 Payment confirmation: one shared function, `markOrderPaid(paystackRef)`

Called by both the webhook and the confirmation-page fallback.

1. Verify the transaction: status is `success`, currency is `NGN`, and the paid amount equals `order.total`. If the amount does not match, do **not** mark the order paid. Set `needsAttention = true`, add a note, and stop (the webhook still returns 200 so Paystack stops retrying).
2. Open one `prisma.$transaction`:
   1. **Claim the order atomically:** `updateMany` where `paystackRef` matches **and** `status = PENDING`, setting `status = PAID`, `paidAt` and `amountPaid`. If the count is 0, another request already processed it, so return success and do nothing else.
   2. **Next receipt number:** one atomic upsert on `ReceiptCounter` for the current year in `Africa/Lagos` time (raw SQL `INSERT ... ON CONFLICT (year) DO UPDATE SET "lastValue" = "lastValue" + 1 RETURNING`). Format as `PD-${year}-${String(lastValue).padStart(4, '0')}` and save it on the order.
   3. If the order has a promo, increment `Promo.usedCount` by 1.
   4. Re-check stock. If any item went out of stock since checkout, keep the order PAID (the money was taken) but set `needsAttention = true` with a note.
3. After the transaction, inside Next's `after()`, send the Resend receipt email to the customer and the admin alert to `Setting.contactEmail` (rule 6.14), so neither delays the response. Only the call that actually claimed the order sends them, so a replayed webhook sends nothing. A failed email is logged and the receipt can be resent from the admin.
4. If the transaction throws, the webhook returns 500 so Paystack retries.

**Webhook (`POST /api/webhooks/paystack`).** Read the raw body with `req.text()`, verify `x-paystack-signature` (HMAC SHA-512 with the secret key), ignore any event other than `charge.success`, then call `markOrderPaid`.

**Confirmation page (`/checkout/confirmation/[ref]`).** Dynamic, `no-store`, `noindex`. It reads the order by `paystackRef`. If still PENDING, it polls for up to 15 seconds. If still PENDING after that, the server calls Paystack's verify endpoint and runs `markOrderPaid`, so a delayed or failed webhook never leaves a paid customer stuck.

### 7.3 Walk-in sale (server action)

1. `requireAdmin()`.
2. Validate product lines or custom lines (custom lines have no `productId`), quantities, discount and payment method (CASH, TRANSFER or POS).
3. In one `prisma.$transaction`: get the next receipt number (same atomic counter) and create the order as WALK_IN, PAID, with `receiptNo`, `paidAt` and `amountPaid`.
4. Return the receipt view with PDF download and an optional email (only if a customer email was entered).

### 7.4 Receipt PDF and email

- `/api/receipts/[id]/pdf` accepts either the admin session or a signed token (HMAC over the order id plus expiry, 90 days). Emailed links carry the token, so customers can download without an account.
- The admin `resendReceipt(orderId)` action issues a fresh token and re-sends the email.
- The receipt shows: receipt number, date, items, subtotal, discount, delivery fee line with Paid or Unpaid, grand total, payment method, business details and NAFDAC number from settings, the footer note, and VOID or REFUNDED if the order was cancelled or refunded.

### 7.5 Admin order management

- The admin can change status (per 6.6), notes, `deliveryFee` and `deliveryFeePaid`. Items, subtotal, discount and total are read-only once the order is no longer PENDING.
- The default orders list hides PENDING website orders. An "Awaiting payment" tab lists them with a "Verify with Paystack" button. They are never auto-deleted, because a customer can still pay late.
- Orders with `needsAttention = true` are highlighted in the list and on the dashboard.

### 7.6 Wholesale enquiry (server action)

Validate with Zod (business name, email, city and state, message), check the honeypot field, rate-limit by IP, then insert an `Enquiry` with status NEW. Inside `after()`, send the admin alert email (rule 6.14). The admin marks the enquiry REPLIED from the inbox.

### 7.7 Merch mutation (server actions in `src/actions/merch.ts`)

`createMerch`, `updateMerch(id, ...)`, `deleteMerch(id)`, each in this order:

1. `requireAdmin()`.
2. Parse the input with Zod on the server (`merchSchema`: `brandId`, `name`, `description`, `price` as integer kobo, `imageUrl` under the Supabase public `media` path, `inStock`, `status`). Return `{ ok: false, error, fieldErrors }` on failure.
3. Write with Prisma. If the brand does not exist, return a field error on `brandId` instead of throwing.
4. Only after a successful write, call `revalidateMerch()` from `lib/revalidation.ts`. Never call `revalidateTag` directly.
5. Return `{ ok: true, data }`. There is no slug and no status transition rule beyond DRAFT and PUBLISHED.

### 7.8 Brand page merchandise stream (`/brands/[slug]`)

1. The page awaits `params`, loads the brand with `getVisibleBrandBySlug` (cached, tag `brands`) and calls `notFound()` if it is missing or unpublished. The brand, story and product grid render without waiting for merch.
2. Below them the page renders a `Merchandise` section containing `<Suspense fallback={<MerchSkeleton />}>` around the async server component `MerchShelf`.
3. `MerchShelf` calls `getVisibleMerchByBrand(brand.id)` (cached, tag `merch`) and the cached settings, then renders cards (image, name, description, price, Buy) or the empty-state text.
4. The page stays static (ISR). No `cookies()`, `headers()`, `searchParams`, `force-dynamic` or `experimental.ppr`. On a statically generated page the Suspense boundary is resolved when the page is generated, so the CDN serves complete HTML. The skeleton is the loading state wherever the render does stream (for example a cache-miss render or client navigation). Do not make the page dynamic to force it to appear.

---

## 8. Caching and ISR

- Public pages (`/`, `/brands/[slug]`, `/products/[slug]`, `/news`) are cached and tagged `brands`, `products`, `merch`, `posts`, `settings`.
- Every admin mutation (brand, product, merch, post or settings save or delete, and stock toggles) calls `revalidateTag(...)` for the affected tags, so changes show immediately.
- Never cached: admin routes, checkout, the confirmation page and every API route except the tagged products list.
- Stock shown on cached pages can lag briefly. That is acceptable because stock and prices are re-validated on the server at checkout.
- The `merch` tag covers `getVisibleMerchByBrand`. Brand mutations also invalidate it (`revalidateCatalog()` = brands + products + merch), so unpublishing a brand hides its merch immediately.

---

## 9. Security

- **Admin auth:** Supabase Auth with public sign-up disabled and one allowed admin user id in an environment variable. `requireAdmin()` verifies `supabase.auth.getUser()` against that id. Call it in **every** server action, route handler and server component that reads or writes admin data. Middleware is an extra layer only, never the sole check.
- **Login hardening:** use Supabase's built-in auth rate limits and add the Upstash limiter on the login attempt path. Use a strong password.
- **Rate limiting:** Upstash Redis on checkout initiation, promo validation, wholesale enquiries and admin login. Do **not** use in-memory limiters, because each serverless instance has its own memory and the limit would not hold.
- **Database:** RLS enabled with no public policies on every table, `Merch` included (section 5). The service-role key never reaches the browser.
- **Uploads:** only through server actions that call `requireAdmin()` and issue signed upload URLs.
- **Headers (`next.config.ts`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and a strict CSP allowing Supabase Storage images. Checkout uses Paystack's redirect URL, so no Paystack script or frame needs to be allowed.
- **Validation:** Zod on every server action and API route.
- **Privacy:** customer names, emails, phones and addresses are personal data. The privacy policy page should state what is collected and why, in line with the Nigeria Data Protection Act.

---

## 10. Performance, accessibility and SEO

- ISR with on-demand revalidation, `next/image` (explicit sizes, WebP/AVIF, priority only for the hero), `next/font` for Baloo, Poppins and Nunito (only the weights used).
- Visible focus states, semantic landmarks, labelled form fields, alt text on all images, and `prefers-reduced-motion` support for the glowing "Browse all products" link.
- Per-page metadata and Open Graph images from brand and product data, `sitemap.ts`, `robots.ts`, Product JSON-LD with price and availability.
- Test scores on a deployed Vercel build, not localhost. Preview deployments send `noindex`, so the SEO category can only be scored on a production deployment.

---

## 11. Changes from the original architecture draft

| # | Problem in the original | Fix |
|---|---|---|
| 1 | No row-level security. Supabase tables are open to the public anon key by default. | RLS on every table, no public policies (section 5) |
| 2 | Idempotency check ran before the transaction, so two simultaneous webhooks could both pass and double-assign receipt numbers and promo counts. | Atomic claim with `updateMany ... status = PENDING` inside the transaction (7.2) |
| 3 | A missed webhook left a paid order stuck as PENDING. | Confirmation-page fallback verifies with Paystack via the same `markOrderPaid` |
| 4 | Receipt year used `new Date().getFullYear()` (UTC server time). | `Africa/Lagos` time throughout |
| 5 | Concurrent first-of-year counter inserts could collide. | Single atomic `INSERT ... ON CONFLICT ... RETURNING` |
| 6 | Delivery fee edits could change `total` after Paystack was charged. | `total` fixed at checkout; delivery fee is separate with its own paid flag (6.4) |
| 7 | In-memory rate limiting offered as an option. | Upstash Redis only |
| 8 | Admin checks covered server actions only. | `requireAdmin()` on actions, route handlers and server components |
| 9 | Receipt PDFs needed auth but customers have no accounts. | Signed, expiring token links (7.4) |
| 10 | Products of an unpublished brand stayed public. | Visibility rule requires both to be published (6.1) |
| 11 | Variants had no sale price. | Added `Variant.salePrice` and the effective price rule (6.2) |
| 12 | Promo `value` comment was ambiguous (basis points vs percent). | Percentage is a whole number from 1 to 100 |
| 13 | `Enquiry` did not match the design's wholesale form. | Fields are business name, email, city and state, message |
| 14 | `Post` had no date field, but the design shows a date on every post card. | Added `Post.publishedAt` |
| 15 | The hub brand card and the brand page hero use different images in the design. | Added optional `Brand.cardImageUrl` |
| 16 | Orders could be hard-deleted or moved to any status. | No hard deletes, enforced transition table (6.6, 6.7) |
| 17 | Payment method was free text and there was no `promoCode` snapshot. | `PaymentMethod` enum and `promoCode` field |
| 18 | No indexes on hot queries. | Indexes on products, orders, order items, posts and brands |
| 19 | Files missing for MVP features: themed pages, sitemap, robots, "Browse all" API, auth, pricing and token helpers. | Added to the directory structure |
| 20 | No admin flow for emailing receipts again. | `resendReceipt` action (7.4) |
| 21 | MVP dashboard listed "low/out-of-stock", but stock has no quantities. | Dashboard shows an out-of-stock list only (6.8) |
| 22 | MVP said Paystack is "loaded only at checkout", but the redirect flow needs no script. | No Paystack script anywhere, and a stricter CSP |
| 23 | Revenue could pass the 32-bit integer range; revenue statuses were undefined. | Defined revenue statuses and bigint note (6.8) |
| 24 | `prisma/` was shown under `src/`. | Moved to the project root |
| 25 | `Brand.slug` and `Post.slug` locking was in the rules but missing from the Prisma comments in `project_context.md`. | All three slug fields carry the "Locked once published" comment in every document |
| 26 | Rule 6.9 said the cart fetches fresh prices, but no endpoint or action was listed for it. | Server actions `getCartDetails` and `previewPromo` in `lib/cart.ts` (6.9) |
| 27 | Scope still said "low/out-of-stock", "Paystack loaded only at checkout" and listed fewer fields than the schema. | Scope aligned with this document |
| 28 | Open items: Next.js version, admin notifications, Careers link and delivery note wording were undecided. | Next.js 15 locked, alert emails (6.14), Careers points to `/contact` (6.15), default delivery note (6.13) |
| 29 | `Setting.socials` is a Prisma `Json` field, which is loosely typed. | Zod schema with safe parse on read and a typed cast on write (6.16) |
| 30 | Lagos time was a rule but had no single implementation point, so `new Date().getFullYear()` could creep in. | One `lib/time.ts` helper used by the receipt counter and dashboard (6.17) |
| 31 | The tree lacked `src/actions/`, `scripts/` and `vercel.json`. `DIRECT_URL` pointed at an IPv6-only host. The Lagos SQL expression would shift days. Brand theme pairing rule was ambiguous. | Tree updated; session pooler for migrations; corrected `AT TIME ZONE` expression (6.17); explicit theme rule (6.12) |
| 32 | No home for brand merchandise. | `Merch` model (RLS from day one), tag `merch`, cached helper in `lib/catalog.ts`, `/admin/merch` CRUD, Suspense-streamed brand page section (6.18, 7.7, 7.8). `lib/catalog.ts` also added to the directory tree, where it was missing. |

---

## 12. Decisions closed before coding

- **Next.js version:** Next.js 15 with `unstable_cache` and `revalidateTag`.
- **Admin notifications:** included in V1. A fire-and-forget Resend email to `Setting.contactEmail` on PAID orders and new enquiries (6.14).
- **Careers link:** points to `/contact` in V1 (6.15).
- **Checkout delivery note:** seeded default is "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed." and stays editable in admin (6.13).
- **Brand merchandise:** a separate `Merch` model, shown only on brand pages. "Buy" is a prefilled WhatsApp link, not the cart or Paystack, in V1 (6.18).

No open items remain.
