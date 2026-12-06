# Purple Desserts

**Sweet things, made in Lagos.**

Storefront, e-commerce, and admin CMS for **Purple Desserts Limited** — home of **Dr. Jiggles Gummies** and **VIBES** snack bars.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4 (`Plus Jakarta Sans`, `Rubik`, `Red Hat Mono`), `lucide-react`
- **Database & ORM:** PostgreSQL (Supabase) with Prisma
- **Auth & Storage:** Supabase Auth & Supabase Storage (`media` bucket)
- **Payments:** Paystack (checkout + webhook verification)
- **Email & Rate Limiting:** Resend, Upstash Redis
- **Testing:** Vitest, ESLint, TypeScript

## Features

### Storefront (`/`)
- **Responsive Design & Navigation:** Announcement bar, desktop navigation, and mobile/tablet hamburger menu (`StorefrontNavbar`) with slide-over `CartDrawer`.
- **Homepage Sections:**
  - Hero with brand intro, CTAs, and curved bottom transition
  - **Our Brands** (Dr. Jiggles Gummies & VIBES)
  - **Best Sellers** with live catalog pricing in Naira (`₦`) and expandable product view
  - **Our Profile, Key Facts & What We Do** (*Create. Build. Grow.*)
  - **About Us** & **Testimonials**
  - **Wholesale & Distributors** enquiry form (`submitEnquiry` server action)
  - **Blog & News** powered by published CMS posts
  - Curved gradient footer with contact info, social links, policies, and regulatory trust marks
- **E-commerce:** Brand pages (`/brands/[slug]`), product detail pages (`/products/[slug]`) with variant selection, cart management, and Paystack checkout (`/checkout`).

### Admin CMS (`/admin`)
- Manage brands, products, variants, news posts, promos, site settings, wholesale enquiries, and orders.
- Record walk-in sales, verify pending Paystack payments, issue/resend PDF receipts, and handle void/refund transitions.

## Project Structure

```text
src/
├── actions/                 # Next.js Server Actions (orders, products, enquiries, auth, etc.)
├── app/
│   ├── (storefront)/        # Public storefront pages & layout (homepage, brands, products, checkout, news)
│   ├── admin/               # Admin CMS routes & login
│   ├── api/                 # API routes (products, Paystack webhooks, etc.)
│   ├── globals.css          # Tailwind v4 @theme tokens & custom styles
│   └── layout.tsx           # Root layout & Google Fonts
├── components/
│   ├── storefront/          # Navbar, CartDrawer, BestSellers, WholesaleForm, CheckoutForm, etc.
│   ├── admin/               # Admin dashboard & management components
│   └── ui/                  # Shared UI primitives
└── lib/                     # Prisma client, Supabase helpers, Paystack, pricing, receipts, utilities
prisma/
├── schema.prisma            # Database schema
├── migrations/              # SQL migrations & RLS setup
└── seed.ts                  # Development/initial database seed
```

## Local Setup

1. Install Node.js 20.9 or later and npm.
2. Install dependencies:

   ```sh
   npm ci
   ```

3. Copy `.env.example` to `.env.local` and fill in your development values. Keep `.env.local` out of Git.
4. Configure Supabase Auth with sign-up disabled, create the single admin user, and set `ADMIN_USER_ID` to that user's ID. The first admin image upload creates the public-read `media` Storage bucket automatically.
5. Apply development migrations and seed the development database:

   ```sh
   npm run db:deploy
   npm run db:seed
   ```

6. Start the development server:

   ```sh
   npm run dev
   ```

The storefront is available at `http://localhost:3000` and the admin login is at `http://localhost:3000/admin/login`.

## Environment Variables

See `.env.example` for the complete list:

- `DATABASE_URL`: Supabase transaction-pooler URL for application queries.
- `DIRECT_URL`: Supabase session-pooler URL for Prisma migrations.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Public Supabase project settings.
- `SUPABASE_SERVICE_ROLE_KEY`: Server-only Storage upload key.
- `ADMIN_USER_ID`: The permitted Supabase Auth admin user ID.
- `PAYSTACK_SECRET_KEY`: Paystack test or live secret key (server-only).
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`: Email delivery configuration.
- `RECEIPT_TOKEN_SECRET`: Strong random server-only secret for signed receipt links.
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`: Shared rate-limit store.
- `NEXT_PUBLIC_SITE_URL`: Canonical site origin, without a trailing slash.

Use separate Supabase projects and secrets for development and production. Never point local tests at production.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start local development |
| `npm run build` | Create and validate the production build |
| `npm run start` | Serve a production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run Vitest unit tests |
| `npm run db:migrate` | Create/apply development migrations |
| `npm run db:deploy` | Apply committed migrations |
| `npm run db:seed` | Seed settings and initial brands |
| `npm run test:concurrency` | Exercise receipt/payment concurrency on an explicitly confirmed dev project |
| `bash scripts/verify-rls.sh` | Probe anonymous Supabase reads/writes on the confirmed dev project |

The production build prerenders public routes from the database. If the transaction pooler is unavailable during a local build, use the development project's session-pooler URL for `DATABASE_URL` for that build; do not change production configuration.

Before either remote check (`test:concurrency` or `verify-rls.sh`), set `PD_DATABASE_ENV=dev` and `PD_DEV_PROJECT_REF` to the confirmed development project. The concurrency check additionally requires `PD_TEST_DATABASE_URL` set to that project's session-pooler URL.

## Admin Runbook

- **Pending payment:** Open **Admin → Orders → Awaiting payment** and choose **Verify with Paystack**. The server verifies status, NGN currency, and amount before assigning a receipt.
- **Record a walk-in sale:** Open **Walk-in**, select in-stock catalogue items or enter custom item names and naira prices, apply an optional fixed naira discount, choose the payment method, and submit. The receipt is available from the resulting order details.
- **Void or refund a sale:** Open the order and use the permitted status transition. Do not delete orders; cancelled orders display as `VOID` and refunded orders remain recorded.
- **Resend a receipt:** Open an order with a receipt number and customer email and select **Resend receipt email**.
- **Needs attention:** The dashboard and order list highlight flagged orders. Review the order notes, resolve the payment/stock issue, then use **Clear attention flag**; the action appends an audit note.
- **Promos:** Create or deactivate promos from **Promos**. Promos are never deleted; usage increments only after payment confirmation.

## Deployment

Deploy the Next.js app to Vercel. Configure production environment variables with production Supabase, Paystack live, Resend, and Upstash values. Apply migrations with `DIRECT_URL`, run the seed against production only after confirming the target project, and set the Paystack webhook URL to:

```text
https://<production-domain>/api/webhooks/paystack
```

Before launch, verify Storage access, Supabase RLS, Resend domain verification, production admin access, backups, and the production payment flow.
