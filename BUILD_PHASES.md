# BUILD_PHASES.md: Purple Desserts MVP V1

**Audience:** an LLM coding agent. **Purpose:** build the Purple Desserts store from an empty folder to a production-ready launch, phase by phase, without deviating.

**Companion documents (must be attached to every session):**

| File | Authority over |
|---|---|
| `purple-desserts-mvp-v1-scope.md` | Which features exist. Nothing outside it gets built. |
| `architecture.md` | Directory structure, Prisma schema, business rules (section 6), critical flows (section 7), security (section 9). |
| `project_context.md` | Same content as `architecture.md` plus locked decisions and the brand guide. |
| `planning.md` | Original task list and timeline. This file refines it. |
| `BUILD_PHASES.md` (this file) | **Order of work, exact steps, gates, and the binding gap-filling decisions in section 3.** |

---

## 0. How to work (read before every phase)

1. **Read first.** At the start of each phase, re-read this file's section for that phase and every document section it names. Do not rely on memory of earlier phases.
2. **Follow the steps in order.** Do not skip, merge, reorder or "improve" steps. Do not add features, pages, libraries, environment variables or tables that are not in the documents or in section 3.
3. **Conflicts.** If two documents disagree, or a step cannot be done as written, **stop and ask the human**. Do not guess. Record the answer in the docs in the same commit.
4. **Gaps.** Where the documents are silent, use the decision in section 3. If section 3 is also silent, stop and ask.
5. **Human steps.** Steps tagged **[HUMAN]** cannot be done by you (accounts, DNS, keys, dashboards). Give the human exact instructions, then **wait**. Never invent keys or credentials. Never put real secrets in a committed file.
6. **Gate.** Every phase ends with a gate. A phase is complete only when **every** gate item passes. If one fails, fix it. Do not start the next phase.
7. **Verification commands** (must all pass at the end of every phase): `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`.
8. **Git.** Work on a branch named `phase-N`. Commit in small logical commits. When the gate passes, merge to `main` and tag `phase-N-complete`.
9. **Phase report.** After the gate, post the report in Appendix E, then **stop and wait for the human to reply `continue`**. Only proceed without waiting if the human has explicitly told you to run continuously, and then only when every gate item is green.
10. **Docs stay in sync.** Any approved change to schema, rules, routes or env vars is written into `architecture.md`, `project_context.md`, `planning.md` and the scope file in the same commit.

---

## 1. Non-negotiable rules (apply in every phase)

**Money**
- All money is integer **kobo**, naira only. Never use floats for money. Use `lib/money.ts` (`toKobo`, `formatNaira`). Admin forms take naira; the database stores kobo.

**Server is the truth**
- Prices, stock, visibility and promos are re-read from Postgres at checkout. The browser cart stores only `productId`, `variantId`, `quantity`.
- A product is publicly visible only if `product.status = PUBLISHED` **and** its brand `published = true`. Every page, API route, sitemap entry, JSON-LD block and checkout validation uses the shared visibility helpers. Never re-implement the filter inline.
- Out of stock = `product.inStock = false`, or the product has variants and every variant is out of stock (architecture 6.3).
- A merch item is publicly visible only if `merch.status = PUBLISHED` **and** its brand `published = true`, through `getVisibleMerchByBrand` in `lib/catalog.ts` (architecture 6.18). Merch is never added to the cart, checkout, orders or receipts (G25).

**Security**
- `requireAdmin()` is called in **every** admin server action, admin route handler and admin server component that reads or writes admin data. Middleware is an extra layer only.
- Zod validates every server action input and every API route input, on the server.
- Rate limiting is Upstash Redis only (checkout initiation, promo preview, wholesale enquiry, admin login). Never an in-memory limiter.
- RLS is enabled on every table with no public policies. The service-role key never reaches the browser. Import `server-only` in every module that uses secrets.
- No Paystack script, iframe or SDK is loaded anywhere. Payment is the redirect flow only.

**Data integrity**
- No hard deletes of orders. Void by status. Receipt numbers are never reused or deleted.
- Receipt numbers are assigned only when an order becomes PAID (website) or at creation (walk-in), from one atomic SQL statement.
- Promos are deactivated, never deleted. Brands and products that have orders are unpublished, never deleted. Merch has no orders and can be deleted (G14).
- `Order.total` is fixed at checkout and never edited after it leaves PENDING. Delivery fee is separate.

**Time**
- All business date logic goes through `lib/time.ts` (`Africa/Lagos`). Never use `new Date().getFullYear()`, `getMonth()` or `getDate()` for business logic. At the end of Phase 6, `grep -rn "getFullYear" src` must return nothing outside `lib/time.ts` and its tests.

**Next.js 15 specifics**
- Use **Next.js 15** only (latest 15.x, at least 15.1 so `after()` is stable). In Next 15, `params`, `searchParams`, `cookies()` and `headers()` are **async**: `const { slug } = await params`.
- Caching: `unstable_cache` with `revalidateTag`. Tags: `brands`, `products`, `merch`, `posts`, `settings`. `unstable_cache` serialises results to JSON, so cached functions must return **plain DTOs** (dates as ISO strings, no Prisma model instances, no BigInt).
- Public storefront pages must stay static/ISR. Never call `cookies()`, `headers()` or `searchParams` in storefront pages or in the root layout. Admin, checkout and confirmation pages are dynamic and `no-store`.
- Emails run in `after()` from `next/server`, never awaited by the main flow.

**Code standards**
- TypeScript `strict: true`. No `any`, no `@ts-ignore`. Server actions return `{ ok: true, data } | { ok: false, error: string, fieldErrors?: Record<string,string[]> }`. Never throw raw errors to the client.
- Every admin mutation: `requireAdmin()` → Zod parse → write → `revalidateTag(...)` through `lib/revalidation.ts` → return result.
- No `console.log` left in committed code. Use `console.error` only for logged failures (failed emails, failed notifications).
- No dead links, no `TODO` left in shipped code except content placeholders tracked in `CONTENT_TODO.md`.
- Accessibility is part of "done": semantic landmarks, labelled fields, visible focus, alt text, `prefers-reduced-motion`.

**Out of scope for V1 (never build):** customer accounts, bundles and gift boxes, scheduled sales, tiered wholesale pricing, multiple admins and roles, CMS for characters and testimonials, quantity-based stock, courier integrations, customer order tracking, a Careers page.

---

## 2. Dependency allowlist and scripts

Install only these (plus their types and what `create-next-app` and `shadcn init` add). Pin exact versions in `package.json` after installing. Use the latest release of each that supports the installed React version. If an install reports peer-dependency conflicts, do not use `--force` or `--legacy-peer-deps`: stop and ask. Anything else needs human approval.

`next@15`, `react`, `react-dom`, `typescript`, `tailwindcss`, shadcn/ui (Radix primitives, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `sonner`), `prisma`, `@prisma/client`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `react-hook-form`, `@hookform/resolvers`, `resend`, `recharts`, `@upstash/redis`, `@upstash/ratelimit`, `@react-pdf/renderer`, `react-markdown`, `server-only`, `date-fns-tz` (optional; `Intl` is acceptable), dev: `vitest`, `tsx`, `eslint` (+ Next config), `@axe-core/cli` (accessibility scan).

`package.json` scripts (create exactly): `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `db:migrate` (`prisma migrate dev`), `db:deploy` (`prisma migrate deploy`), `db:seed` (`prisma db seed`), `test:concurrency` (`tsx scripts/test-concurrency.ts`), `postinstall` (`prisma generate`, required so Vercel builds have the Prisma client). Also set `"prisma": { "seed": "tsx prisma/seed.ts" }`.

---

## 3. Binding gap-filling decisions

The documents are silent on these. Follow them exactly. Record each in the docs as you implement it.

| # | Decision |
|---|---|
| G1 | Add env var **`RESEND_FROM_EMAIL`** (for example `Purple Desserts <orders@your-verified-domain>`). Add it to `.env.example`, Vercel, and the env lists in `architecture.md` section 4 and `project_context.md` section 6. |
| G2 | The dashboard lives at **`/admin/dashboard`**. `/admin` redirects to it. Login is `/admin/login`, outside the `(dashboard)` group. |
| G3 | Dashboard date filter uses **`paidAt`** in Lagos days. Presets: Today, Last 7 days, Last 30 days (default), This month, Custom range. Average order value = revenue ÷ count of revenue-status orders in range (0 if none). Top products and top brands: top 5 by `priceSnapshot × quantity` over revenue-status orders in range; custom lines (no `productId`) are excluded from both. |
| G4 | Hub shows the **3** newest published posts. `/news` lists all published posts newest first, no pagination in V1. Admin lists (orders, products, merch, posts, enquiries) paginate at 25. |
| G5 | **Late payment on a cancelled order.** In `markOrderPaid`, if the atomic claim updates 0 rows, re-read the order. If its status is CANCELLED and it has no `receiptNo`, set `needsAttention = true`, append a note "Payment received after cancellation. Refund in Paystack.", and return success. Otherwise do nothing. |
| G6 | **Walk-in form:** discount is a fixed naira amount (capped at subtotal). `amountPaid = total`. No delivery-fee field on the form (the order detail page can still set it). Out-of-stock catalog products are disabled in the picker; custom lines are the fallback. A receipt email is sent only if a customer email is entered. Walk-in orders always have `source = WALK_IN`, `status = PAID`, `paymentMethod` of CASH, TRANSFER or POS. |
| G7 | The checkout server action **returns `{ ok: true, data: { authorizationUrl } }`**. The client navigates with `window.location.assign(authorizationUrl)`. Do not call `redirect()` to the external Paystack URL. |
| G8 | **CSP** is a static header set in `next.config.ts` (no nonces, because nonces force dynamic rendering and would break ISR). Production policy: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://<supabase-host>; font-src 'self'; connect-src 'self' https://<supabase-host>; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests`. In development only, add `'unsafe-eval'` to `script-src`. Derive `<supabase-host>` from `NEXT_PUBLIC_SUPABASE_URL`. Also set `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. For `/admin/:path*`, `/checkout/:path*` and `/api/:path*` also set `X-Robots-Tag: noindex`, and set `Cache-Control: no-store` on all of them except `/api/products` (leave that route's caching to Next and its tagged cache). |
| G9 | Use **two Supabase projects**: `dev` (all local work and tests, including concurrency tests) and `prod` (launch only). Receipt numbers consumed by tests must never exist in prod. Production runs on Supabase **Pro** and Vercel **Pro** (free tiers pause or restrict commercial use). |
| G10 | The browser cart is a React context + `useReducer` persisted to `localStorage` under the key `pd_cart_v1`, read inside `useEffect` (avoid hydration mismatch). No cart library. Quantity per line: integer 1–99. Max 50 lines. |
| G11 | Post body renders with `react-markdown` with **no** raw-HTML plugins (never add `rehype-raw`). Links get `rel="noopener noreferrer"`. |
| G12 | **Image uploads:** allowed types `image/jpeg`, `image/png`, `image/webp`, `image/avif`; max 5 MB; **no SVG**. Server action validates type, size and an admin session, then returns a signed upload URL for bucket `media` with a random path `uploads/<uuid>.<ext>`. Store the full public URL (`${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/<path>`) in the database. |
| G13 | **Slugs:** auto-generated from the name (kebab-case), unique-checked, editable only while the record is a draft/unpublished. The server rejects a slug change when the record is currently published. |
| G14 | **Deletion:** Brand can be deleted only if it has zero products. Product can be deleted only if no `OrderItem` references it; otherwise the server returns "Unpublish instead". Posts can be deleted. Variants can be removed while editing a product (order snapshots keep the history). Merch can be deleted (no order references it), and deleting a brand cascades to its merch. Promos and orders: no delete. |
| G15 | `markOrderPaid(paystackRef, deps?)` accepts injectable `verify` and `now` so tests can run without calling Paystack and can fix the clock. Production callers pass nothing. |
| G16 | Seed slugs are exactly `dr-jiggles` (name "Dr. Jiggles Gummies") and `vibes` (name "VIBES"). The static Meet the Gang section renders only when `brand.slug === 'dr-jiggles'`. |
| G17 | Seed brand colours (placeholders until the human supplies the design's hex values, which then replace them through the admin): **Dr. Jiggles** `bgColor #9C01E6`, `accentColor #A8E6CF`; **VIBES** `bgColor #E40A7D`, `accentColor #FFF6B7`. Both pass the G20 rule (verified: text 5.90 and 4.53, accent text 13.38 and 17.19, accent against background 4.18 and 4.12). List both as placeholders in `CONTENT_TODO.md`. The seed computes `textColor` with `contrast.ts` and **fails loudly** if any seeded pairing breaks G20. |
| G18 | Emails are simple HTML with inline styles (no template libraries). Receipt email contains the receipt number, items, totals and a signed PDF link. Admin alert emails are short plain text with the order or enquiry summary and a link to the admin page. |
| G19 | The confirmation page never exposes more than: order status, receipt number (when PAID), item names and quantities, total. It is looked up by the unguessable `paystackRef`. The cart is cleared on the client only when the page shows PAID. |
| G20 | **Brand theme rule.** `textColor` is whichever of `#111111` or `#FFFFFF` has the higher contrast with `bgColor`, and must reach 4.5:1 on `bgColor`. The text colour used on accent surfaces (computed the same way from `accentColor`, not stored) must reach 4.5:1 on `accentColor`. `accentColor` against `bgColor` must reach 3:1 (non-text UI contrast). The accent is used only for surfaces such as buttons, badges, bands and borders, never as a text colour. `lib/contrast.ts` exposes `checkTheme(bg, accent)` returning `{ ok, textColor, onAccent, errors[] }`. The client picker and the server action both use it. |
| G21 | `DIRECT_URL` is the Supabase **session pooler** string (port 5432, host `*.pooler.supabase.com`, user `postgres.<project-ref>`), not the `db.<ref>.supabase.co` host, which is IPv6-only and fails on IPv4-only networks (common in Nigeria). `DATABASE_URL` stays the transaction pooler (port 6543, `?pgbouncer=true`). |
| G22 | **Regions:** Supabase `eu-west-2` (London), Upstash `eu-west-1` (Ireland), Vercel functions pinned to `lhr1` through `vercel.json` (`{ "regions": ["lhr1"] }`), so the database, cache and functions sit close together. Public pages are served from the CDN regardless. |
| G23 | `markOrderPaid` first does a read-only lookup by `paystackRef`. If the order does not exist, return. If its status is not PENDING, skip the Paystack verify call and go straight to the G5 check. This avoids a Paystack API call on every webhook replay; correctness still rests on the atomic claim. |
| G24 | **Lighthouse rule:** mobile profile, median of 3 runs. Accessibility, Best Practices and SEO must be **100**. Performance is a 100 target with a **floor of 95**, and anything below 100 needs a named cause written in `TEST_REPORT.md` and the human's approval. SEO is scored on a **production** deployment because preview deployments send `noindex`. Performance, accessibility and best practices are scored on a preview with Vercel Deployment Protection disabled **[HUMAN]** (or a shareable link). Never remove features to game a score. |
| G25 | **Merch Buy action.** Merch is not part of the cart, `Order`, checkout or receipts in V1. A merch card's "Buy" is a plain link (no client JavaScript) to a prefilled WhatsApp chat. `buildWhatsAppLink(whatsapp, message)` in `lib/settings.ts` accepts a phone number or a `wa.me` or `api.whatsapp.com` URL, keeps only the digits of the number, URL-encodes `message`, and returns `https://wa.me/<digits>?text=<encoded>`, or `null` when the value is empty or has fewer than 10 digits. The message is `Hi Purple Desserts, I would like to order: <name> (<brand name>), <formatNaira(price)>.` When the helper returns `null`, the button links to `/contact`. The link opens in a new tab with `rel="noopener noreferrer"`. The price in the message is informational only; the business confirms price and delivery in the chat. An out-of-stock item renders a disabled button labelled "Out of stock" instead of a link. Selling merch through the cart and Paystack is a new scope decision: stop and ask. |
| G26 | **Merch data rules.** `merchSchema` (Zod, server side): `brandId` non-empty string; `name` trimmed, 1 to 120 characters; `description` trimmed, 1 to 2000 characters; `price` integer kobo from 1 to 2147483647 (the form converts naira with `toKobo`); `imageUrl` must start with `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/` (G12); `inStock` boolean; `status` DRAFT or PUBLISHED. Merch has no slug, no public URL, no sitemap entry and no JSON-LD. Storefront order is `createdAt` ascending, then `id`. Merch of an unpublished brand is invisible even when PUBLISHED. The admin brand dropdown lists all brands, published or not. |

---

## Phase 0: Human prerequisites (day 0)

Read `planning.md` section 1. Ask the human to do these now and confirm each in writing before the phase that needs it.

- **[HUMAN]** Create **two** Supabase projects (`dev`, `prod`). Disable public sign-ups in Auth settings on both. Create one admin user in each. Choose region `eu-west-2` (London) (G22). Give you the **dev** values only: project URL, anon key, service-role key, `DATABASE_URL` (transaction pooler, port 6543, `?pgbouncer=true`), `DIRECT_URL` (**session pooler**, port 5432, G21), and the dev admin user id.
- **[HUMAN]** Create an Upstash Redis database in `eu-west-1` (Ireland). Provide `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- **[HUMAN]** Create a Paystack account. Provide **test** secret key now. Start live business activation immediately (it takes days).
- **[HUMAN]** Create a Resend account, add the sending domain, set SPF and DKIM DNS records. Provide the API key and the from address (G1).
- **[HUMAN]** Create a GitHub repo and a Vercel project linked to it. Provide the production domain plan.
- **[HUMAN]** Provide the design PDF details you need: brand colours per brand (G17), copy for About, hero text, Meet the Gang profiles. Anything missing becomes an entry in `CONTENT_TODO.md`; do not block on it.

**Gate:** you hold the dev credentials and have written them to a local, git-ignored `.env.local`. Nothing secret is committed.

---

## Phase 1: Foundation, database and auth

**Read first:** architecture sections 3, 4, 5, 9; planning section 2; this file's sections 1–3.

**Steps**

1. Run `npx create-next-app@15` (App Router, TypeScript, Tailwind, ESLint, `src/` directory, no Turbopack requirement). Run `npx shadcn@latest init`. Add shadcn components as needed in later phases (`button`, `input`, `label`, `textarea`, `select`, `checkbox`, `switch`, `dialog`, `alert-dialog`, `dropdown-menu`, `table`, `tabs`, `badge`, `card`, `sheet`, `sonner`, `form`).
2. Install the allowlist from section 2. Add the scripts. Add `vitest.config.ts`. Create `.gitignore` entries for `.env*` (keep `.env.example`).
3. Create the **directory structure exactly as in architecture section 3**, which now includes `src/actions/` (server actions grouped by domain), `scripts/` and `vercel.json`, and create `CONTENT_TODO.md`. Create empty placeholder files only where later phases fill them.
4. **Fonts and theme:** `next/font/google` for `Baloo_2`, `Poppins`, `Nunito`, loading only the weights used (suggest Baloo 2: 700/800; Poppins: 500/600/700; Nunito: 400/600/700). Define Tailwind theme tokens: pink `#E40A7D`, purple `#9C01E6`, white, black, and pastels `#FFF6B7`, `#A8E6CF`, `#B3E5FC`, `#FFD3B6`. The brand guide wins over the mock-up. Map shadcn CSS variables to these tokens.
5. **Prisma:** create `prisma/schema.prisma` at the project root, **copied exactly from architecture section 5**. Datasource uses `url = env("DATABASE_URL")` and `directUrl = env("DIRECT_URL")`. Run `npm run db:migrate -- --name init` against dev.
6. **RLS migration:** run `npx prisma migrate dev --create-only --name enable_rls`, then write into the generated SQL one statement per table: `ALTER TABLE "<Table>" ENABLE ROW LEVEL SECURITY;` for `Brand`, `Product`, `Variant`, `Merch`, `Order`, `OrderItem`, `ReceiptCounter`, `Promo`, `Post`, `Enquiry`, `Setting`. The `Merch` statement must read exactly `ALTER TABLE "Merch" ENABLE ROW LEVEL SECURITY;`, and no `CREATE POLICY` may be written for it (no public policies). Apply with `npm run db:migrate`. Add a comment in the migration that every future migration adding a table must enable RLS in the same migration.
7. **Verify RLS** with the anon key: for each table (including `Merch`), `curl "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/<Table>?select=*" -H "apikey: $ANON" -H "Authorization: Bearer $ANON"`. Every response must be an empty array or a permission error, never rows. Also attempt one `POST` insert and confirm it is rejected. Save the commands as `scripts/verify-rls.sh` (reads env vars) and run it after the seed in step 12.
8. **Libraries (with unit tests):**
   - `lib/money.ts`: `toKobo(nairaString|number)` (string-based rounding, no float drift), `formatNaira(kobo)` (`₦` with thousands separators, show kobo digits only when non-zero).
   - `lib/time.ts`: `getLagosYear(date = new Date())`, `lagosDateKey(date)`, `formatLagosDate(date)`, using `Intl.DateTimeFormat` with `timeZone: 'Africa/Lagos'`. Tests at 31 Dec 23:30 and 1 Jan 00:30 Lagos time (construct the instants in UTC).
   - `lib/contrast.ts`: relative luminance, contrast ratio, `pickTextColor(bg)` returning `#111111` or `#FFFFFF`, `meetsAA(ratio)` (≥ 4.5), and `checkTheme(bg, accent)` implementing G20. Tests for known pairs (black on white = 21, identical colours = 1), the three G20 checks (including the placeholder palettes in G17 passing and a failing example for each check), and hex validation (3- and 6-digit, reject invalid).
   - `lib/settings.ts`: Zod `socialsSchema` (all optional strings, URLs or handles), `getSettings()` with `safeParse` on read and empty fallback, typed cast to `Prisma.InputJsonValue` on write (architecture 6.16). Also `buildWhatsAppLink(whatsapp, message)` (G25).
   - `lib/prisma.ts`: singleton client.
9. **Supabase helpers:** `lib/supabase/server.ts` (`@supabase/ssr` `createServerClient` with `await cookies()`), `lib/supabase/client.ts` (browser client, used only for signed uploads), `lib/supabase/admin.ts` (service-role client, `import 'server-only'`).
10. **Auth:** `lib/auth.ts` exports `requireAdmin()` (calls `supabase.auth.getUser()`, **never** `getSession()`; compares `user.id` to `ADMIN_USER_ID`; redirects to `/admin/login` if absent or different) and `getAdminOrNull()` (returns the user or null, for route handlers). `middleware.ts` refreshes the Supabase session cookie and redirects `/admin/*` (except `/admin/login`) to login when there is no session; matcher is `/admin/:path*` only.
11. **Rate limiting:** `lib/ratelimit.ts` with named Upstash sliding-window limiters: `checkout` (10 per 10 min per IP), `promo` (20 per 10 min per IP), `enquiry` (5 per hour per IP), `login` (5 per 10 min per IP+email). Helper `getClientIp()` reads `x-forwarded-for` first value. Return `{ ok: false, error: 'Too many attempts. Try again shortly.' }` when limited.
12. **Revalidation:** `lib/revalidation.ts` exports one helper per tag (`revalidateBrands`, `revalidateProducts`, `revalidateMerch`, `revalidatePosts`, `revalidateSettings`) plus `revalidateCatalog()` (brands + products + merch, because a brand's `published` flag decides merch visibility). Mutations never call `revalidateTag` directly.
13. **Admin login:** `/admin/login` page and a server action (`signInWithPassword`, rate-limited, generic error message "Invalid email or password", redirect to `/admin/dashboard` on success). `/admin` page redirects to `/admin/dashboard`. Admin layout sets `robots: noindex` and `export const dynamic = 'force-dynamic'`. Add a placeholder dashboard page that calls `requireAdmin()`.
14. **`next.config.ts`:** security headers and cache/robots headers exactly per G8; `images.remotePatterns` for the Supabase host with `pathname: '/storage/v1/object/public/media/**'`; derive the host from `NEXT_PUBLIC_SUPABASE_URL`. Also create `vercel.json` with `{ "regions": ["lhr1"] }` (G22).
15. **Storage [HUMAN-assisted]:** the `media` bucket on dev is **public read only** with **no** insert/update/delete policies. Ask the human to create it, or create it with the service-role client in a one-off script and document it.
16. **Seed (`prisma/seed.ts`, idempotent via upserts):**
    - `Setting` row `id: 'global'` with `deliveryNote = "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed."`, placeholder contacts, `nafdacNumber: ""`, `socials: {}`, a short announcement text, `receiptFooter`, and `contactEmail` set to the human's real email.
    - Brands `dr-jiggles` and `vibes` (G16, G17), `published: true`, `sortOrder` 1 and 2, placeholder images from `/public`, colours from G17, `textColor` computed with `contrast.ts`.
17. **`.env.example`** with every variable from architecture section 4 plus `RESEND_FROM_EMAIL`. Mirror the same list into Vercel **[HUMAN]**. Apply G1 doc updates.
18. Push, confirm the Vercel preview builds.

**Gate**
- [ ] Admin can sign in; `/admin` and `/admin/dashboard` redirect to login when signed out; a different Supabase user is rejected.
- [ ] `scripts/verify-rls.sh` shows no readable rows and a rejected write on every table, including `Merch`.
- [ ] Seed ran; two brands and one `Setting` row exist; re-running the seed creates no duplicates.
- [ ] Unit tests pass for money, time, contrast, socials schema.
- [ ] Response headers on a preview URL include the CSP, `X-Frame-Options`, `nosniff`.
- [ ] Preview deployment is live; verification commands pass.

---

## Phase 2: Admin CMS

**Read first:** architecture 5 (schema), 6.1, 6.2, 6.3, 6.10, 6.12, 6.16, 6.18, 7.7; planning section 3; G12–G14, G26.

**Steps**

1. **Admin shell:** `(dashboard)/layout.tsx` calls `requireAdmin()`; responsive navigation (works on mobile) linking Dashboard, Brands, Products, Merch, Posts, Orders, Walk-in, Promos, Enquiries, Settings, plus Sign out. Shared components: page header, data table with 25-row pagination, form field wrappers, confirm dialog, toasts (`sonner`), `MoneyInput` (naira in, kobo out via `toKobo`), `ImageUploader`.
2. **Image upload action** (`src/actions/uploads.ts`): `requireAdmin()`, validate per G12, return a signed upload URL (service-role `createSignedUploadUrl`). The client uploads with the browser client's `uploadToSignedUrl`, then stores the returned public URL in the form.
3. **Slug utility** (`lib/slug.ts`): `slugify`, uniqueness check per model, G13 lock rule, with tests.
4. **Settings** (`/admin/settings`): business name, contact email, phone, address, NAFDAC number, socials (validated with `socialsSchema`), announcement bar text, receipt footer, checkout delivery note. Saves call `revalidateSettings()`.
5. **Brands** (`/admin/brands`): list; create/edit with name, slug, tagline, story, logo, optional card image, hero, `bgColor`, `accentColor`, sort order, published toggle. `ContrastColorPicker` shows live preview and a contrast warning. **The server action recomputes `textColor` and runs `checkTheme` (G20) and rejects the save with the returned errors if any check fails** (test this path directly, bypassing the client). Delete per G14. Saves call `revalidateCatalog()`.
6. **Products and variants** (`/admin/products`): required brand dropdown fed from the database (new brands appear automatically); name, slug, description, price and optional sale price (naira input; sale price must be lower than price), multiple images (reorderable), variant rows (label, price, optional sale price, in/out of stock, sort order), best-seller flag, sort order, in/out-of-stock toggle, draft/published. Quick in/out-of-stock toggle in the list. Save product and variants in one `prisma.$transaction`. Saves call `revalidateProducts()`.
7. **Merch** (`/admin/merch`, built directly after Products because the forms share the brand dropdown, `MoneyInput` and `ImageUploader`): list (25 per page, brand name, status and stock badges) with create, edit and delete. Fields: name, description (textarea), price (naira typed in `MoneyInput`, converted to kobo with `toKobo`), image (`ImageUploader`, G12), in/out-of-stock toggle, brand (required dropdown fed from the database, including unpublished brands), status (draft/published). Server actions in `src/actions/merch.ts` (`createMerch`, `updateMerch`, `deleteMerch`), each in this order: `requireAdmin()` → Zod parse on the server with `merchSchema` (G26) → Prisma write → `revalidateMerch()` from `lib/revalidation.ts`, called only after a successful write → standard result. An unknown brand returns a field error on `brandId`. Delete uses a confirm dialog that states the item is removed permanently (G14). No slug field. The admin list reads Prisma directly (uncached, behind `requireAdmin()`).
8. **Posts** (`/admin/posts`): title, slug, category, image, excerpt, body (Markdown textarea), status. Set `publishedAt` the first time status becomes PUBLISHED and never overwrite it afterwards. Saves call `revalidatePosts()`.
9. **Enquiries inbox** (`/admin/enquiries`): list (business name, email, city and state, phone, message, date) with NEW/REPLIED toggle. No revalidation needed (not public).
10. **Visibility helpers** (`lib/catalog.ts`) now, because the admin and storefront both need them: `getVisibleBrands()`, `getVisibleBrandBySlug()`, `getVisibleProducts()`, `getVisibleProductBySlug()`, `getBestSellers()`, `getVisibleMerchByBrand(brandId)`, `isOutOfStock(product)`, `getEffectivePrice(product|variant)`. Each is wrapped in `unstable_cache` with the right tag and returns plain DTOs (section 1). `getVisibleMerchByBrand` uses `unstable_cache(fn, ['visible-merch-by-brand', brandId], { tags: ['merch'] })`, filters `status = PUBLISHED` and `brand.published = true` in one query, orders by `createdAt` then `id`, and returns a `MerchDTO` (`id, brandId, name, description, price, imageUrl, inStock, createdAt, updatedAt`, dates as ISO strings). Unit-test `isOutOfStock`, visibility logic and the merch visibility rule with fixtures.
11. **Pricing library** `lib/pricing.ts` is Phase 4, not now.

**Gate**
- [ ] Add a third brand and a product under it in the admin; it appears in the product brand dropdown immediately.
- [ ] Create a merch item in the admin with a naira price; it is stored as integer kobo and shown back in naira. Invalid input (empty name, zero price, image URL outside the `media` path) is rejected by the server with field errors.
- [ ] Merch actions refuse a signed-out call, and a successful merch write calls `revalidateMerch()` (test that a failed write does not).
- [ ] Deleting a merch item works; deleting a brand that has merch but no products also removes its merch.
- [ ] A brand colour pairing under 4.5:1 is rejected by the server action even with the client check disabled.
- [ ] Slug of a published record cannot be changed; of a draft can.
- [ ] A brand with products and a product with orders cannot be deleted.
- [ ] Every action refuses a signed-out call (test by calling the action without a session).
- [ ] Every form shows server-side validation errors for invalid input.
- [ ] Unit tests for slug, visibility, stock, effective price pass; verification commands pass.

---

## Phase 3: Storefront

**Read first:** architecture 2, 6.1–6.3, 6.11, 6.15, 6.18, 7.8, 8, 10; scope "Storefront"; planning section 4; G25.

**Steps**

1. **Global chrome** in `(storefront)/layout.tsx` (static; no `cookies()`/`headers()`): announcement bar and footer read from cached settings; responsive header with cart badge (client island reading the cart context); footer shows contacts, socials, NAFDAC number, and a Careers link pointing to `/contact`. Wrap the app in the cart provider (implemented in Phase 4; use a stub context now that returns zero items).
2. **`ThemeProvider`:** wraps brand pages and injects `--brand-bg`, `--brand-accent`, `--brand-text` from the brand record and `--brand-on-accent` (computed with `pickTextColor(accentColor)`) as inline CSS variables on a wrapper element. Accent is used only for surfaces and borders, never as a text colour (G20).
3. **Themed `loading.tsx`, `not-found.tsx`, `error.tsx`** (error is a client component with a retry button).
4. **`GET /api/products`:** returns all visible products (DTO: id, slug, name, brand name and slug, image, effective price, fromPrice flag, out-of-stock flag) from the tagged cached helper. Validate nothing from the query string.
5. **Hub (`/`):** hero; brands grid (visible brands by `sortOrder`, card image falls back to hero); best sellers (up to 4, ordered by `sortOrder`, out-of-stock ones shown but not purchasable) with the glowing "Browse all products" toggle (`BestSellers` client component: first click fetches `/api/products`, keeps the result in memory, expands in place, toggles back to four; glow is disabled under `prefers-reduced-motion`; button has `aria-expanded`); static About; wholesale enquiry form; static testimonials (two placeholders tracked in `CONTENT_TODO.md`); latest 3 published posts by `publishedAt`.
6. **Wholesale enquiry** (`src/actions/enquiries.ts`, `WholesaleForm`): fields business name, email, city and state, optional phone, message; honeypot field (hidden, must be empty, silently succeed if filled); `enquiry` rate limit; Zod; insert `Enquiry` NEW; send the admin alert in `after()` once `lib/notifications.ts` exists (create it now with `notifyAdmin(subject, text)` using Resend and `Setting.contactEmail`; failures only `console.error`).
7. **Brand pages (`/brands/[slug]`):** `generateStaticParams` from visible brands with `dynamicParams` left true. Unpublished or unknown slug returns `notFound()`. Content: "← Back to Purple Desserts" bar, themed hero, tagline, story, product grid (visible products of that brand), the Merchandise section (step 8), cross-links to other visible brands, and the static Meet the Gang section only when `brand.slug === 'dr-jiggles'` (six profile placeholders tracked in `CONTENT_TODO.md`). Metadata and Open Graph from brand data.
8. **Merchandise section (Suspense streaming):** build `components/storefront/MerchSection.tsx` exporting `MerchShelf` (async server component), `MerchCard` and `MerchSkeleton` (a static placeholder grid with the same card layout, `aria-hidden`, any pulse animation disabled under `prefers-reduced-motion`). In `brands/[slug]/page.tsx`, after the story and product grid, render:
   ```tsx
   <section aria-labelledby="merch-heading">
     <h2 id="merch-heading">Merchandise</h2>
     <Suspense fallback={<MerchSkeleton />}>
       <MerchShelf brandId={brand.id} brandName={brand.name} />
     </Suspense>
   </section>
   ```
   `MerchShelf` runs inside the stream and reads only cached helpers:
   ```tsx
   export async function MerchShelf({ brandId, brandName }: { brandId: string; brandName: string }) {
     const [merchItems, settings] = await Promise.all([getVisibleMerchByBrand(brandId), getSettings()]);

     if (merchItems.length === 0) {
       return <p style={{ color: 'var(--brand-text)' }}>No merchandise available for this brand currently.</p>;
     }

     return (
       <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
         {merchItems.map((item) => (
           <MerchCard key={item.id} item={item} brandName={brandName} whatsapp={settings.socials.whatsapp} />
         ))}
       </div>
     );
   }
   ```
   `MerchCard` shows the image with `next/image` (explicit `sizes`, `alt={item.name}`, not priority), the name as an `h3`, the description, the price through `formatNaira`, and the Buy control per G25 (accent surface with `--brand-on-accent` text; a disabled "Out of stock" button when `inStock` is false). Use the brand text colour for text on the themed background, not `text-muted-foreground`, because only `textColor` is guaranteed 4.5:1 on `bgColor` (G20). The page stays static: no `cookies()`, `headers()`, `searchParams`, `force-dynamic` or `experimental.ppr`. On a statically generated page the Suspense boundary resolves when the page is generated, so the CDN serves complete HTML; the skeleton is the loading state wherever the render does stream. Do not make the page dynamic to force the skeleton to show.
9. **Product page (`/products/[slug]`):** `notFound()` unless visible. Image gallery, price with original struck through when on sale, "From ₦X" logic per 6.2, `VariantPicker` (disables out-of-stock variants; selects the first available), add-to-cart button disabled when out of stock (wires to the real cart in Phase 4), Product JSON-LD (`offers` with price in naira as a decimal string, `priceCurrency: "NGN"`, `availability` InStock/OutOfStock; use `AggregateOffer` with `lowPrice`/`highPrice` when variants differ). Metadata and Open Graph from product data.
10. **News (`/news`, `/news/[slug]`):** list and detail from published posts; body through `react-markdown` (G11); date via `formatLagosDate`. Unpublished slug → `notFound()`.
11. **Static pages** (`(static)/about`, `contact`, `privacy`, `terms`, `cookies`): Contact shows settings contacts. Privacy states what personal data is collected (names, emails, phones, addresses), why, retention and contact, in line with the Nigeria Data Protection Act. Terms and Cookies use clearly marked placeholder legal text tracked in `CONTENT_TODO.md`.
12. **`sitemap.ts`** (hub, static pages, visible brands, visible products, published posts, `/news`) and **`robots.ts`** (allow all, disallow `/admin`, `/checkout`, `/api`; sitemap URL from `NEXT_PUBLIC_SITE_URL`).
13. Run a first Lighthouse (mobile) on the preview deployment for `/`, `/brands/dr-jiggles`, and a product page. Fix anything under 100 now, not in Phase 6.

**Gate**
- [ ] Brand or product saved in admin appears on the live preview **without a redeploy**; unpublishing a brand removes its page (404), its products from the hub, "Browse all", product URLs and sitemap.
- [ ] "Browse all products" expands and collapses in place without a navigation, and does not fetch twice.
- [ ] A new third brand renders with the shared template and its own colours; Meet the Gang does not appear on it.
- [ ] A published merch item of a published brand appears in that brand's Merchandise section **without a redeploy**; a draft item, or any item of an unpublished brand, never does; unpublishing the brand removes its merch with the page.
- [ ] A brand with no published merch shows exactly "No merchandise available for this brand currently."; an out-of-stock item shows a disabled "Out of stock" button; the Buy link opens a prefilled WhatsApp chat, or `/contact` when no number is set.
- [ ] `/brands/dr-jiggles` still builds as a static route (○ or ●) with the Suspense section in place, and the brand page keeps its Lighthouse scores.
- [ ] Public pages are statically rendered (build output shows ○ or ● for `/`, brand and product routes, not λ).
- [ ] No console errors; no layout shift on hero; keyboard-only navigation works with visible focus.
- [ ] Verification commands pass.

---

## Phase 4: Cart, checkout and Paystack

**Read first:** architecture 6.4–6.6, 6.9, 6.13, 6.14, 7.1, 7.2, 7.4; project_context 5.5; G5, G7, G10, G15, G18, G19. This is the highest-risk phase. Follow the flows literally.

**Steps**

1. **`lib/pricing.ts`:** `effectivePrice`, `calcSubtotal`, `calcDiscount(type, value, subtotal)` (PERCENTAGE = `round(subtotal × value / 100)`, FIXED = `value`, always capped at `subtotal`, never negative), `calcTotal`. Unit tests: variants, sale prices, percentage rounding (for example 10% of ₦1,234.50), fixed discount larger than subtotal, zero subtotal.
2. **Cart provider** (`components/storefront/CartProvider.tsx`): per G10; actions add, setQuantity, remove, clear; stores `{ productId, variantId|null, quantity }` only. Replace the Phase 3 stub.
3. **`lib/cart.ts` server actions** (`"use server"`): `getCartDetails(lines)` (Zod, max 50 lines, quantities 1–99; re-reads each line through the visibility helpers; returns name, image, effective price, stock state and a per-line status `ok | out_of_stock | removed`) and `previewPromo(code, lines)` (rate-limited by IP via the `promo` limiter; display-only; returns discount or a clear error; writes nothing).
4. **Cart drawer** (`CartDrawer`): quantity controls, per-line status notices (removed or unpublished items are dropped with a notice; out-of-stock lines cannot proceed), subtotal from fresh prices, "Checkout" button disabled when the cart is empty or contains a blocked line. Wire product page and product cards to real add-to-cart.
5. **Checkout page (`/checkout`):** dynamic, `no-store`, `noindex`. Fields: name, email, phone, address, state (select of 36 states plus FCT, Appendix B). Order summary from `getCartDetails`, promo field using `previewPromo`, and the **delivery note** from `Setting.deliveryNote` shown both near the form and in the order summary. Pay button disabled while submitting.
6. **`lib/paystack.ts`:** `initializeTransaction({ email, amount, reference, callbackUrl, metadata })` (POST `https://api.paystack.co/transaction/initialize`, `Authorization: Bearer PAYSTACK_SECRET_KEY`, currency NGN), `verifyTransaction(reference)` (GET `/transaction/verify/:reference`), `verifySignature(rawBody, signatureHeader)` (HMAC SHA-512 with the secret key, compared with `crypto.timingSafeEqual` on equal-length buffers). Import `server-only`. Unit-test `verifySignature` with a known body and key.
7. **Checkout action** (`src/actions/checkout.ts`, flow 7.1 literally): `checkout` rate limit → Zod → re-fetch every line and the promo from Postgres → visibility and stock checks → calculate `subtotal`, `discount`, `total` → `paystackRef = PSK_${crypto.randomUUID()}` → insert PENDING WEBSITE order with `promoId`, `promoCode`, `paymentMethod: PAYSTACK` and `OrderItem` snapshots (`nameSnapshot` = product name plus variant label, `priceSnapshot` = effective unit price) → `initializeTransaction` with `callbackUrl = ${NEXT_PUBLIC_SITE_URL}/checkout/confirmation/${paystackRef}` and `metadata.orderId` → return `{ authorizationUrl }` (G7). If Paystack initialisation fails, leave the order PENDING and return a friendly error.
8. **`lib/orders.ts`:**
   - `ORDER_TRANSITIONS` constant exactly as architecture 6.6, plus `canTransition(order, next)` which also restricts WALK_IN orders to CANCELLED or REFUNDED and forbids PENDING → PAID outside `markOrderPaid`. Unit-test the full table.
   - `markOrderPaid(paystackRef, deps = { verify: verifyTransaction, now: () => new Date() })` implementing flow 7.2 exactly, plus the G23 short-circuit: (1) verify `status === 'success'`, currency `NGN`, amount equals `order.total`; on mismatch set `needsAttention = true` with a note and return without marking paid; (2) one `prisma.$transaction`: atomic claim via `updateMany` where `paystackRef` matches **and** `status = PENDING` setting `status = PAID`, `paidAt`, `amountPaid`; if count is 0 apply **G5** and return success; next receipt number; increment `Promo.usedCount` if a promo is attached; re-check stock and set `needsAttention` with a note if any line went out of stock; (3) after the transaction, in `after()`: customer receipt email and admin alert (only the call that claimed the order sends them); (4) if the transaction throws, rethrow so the webhook returns 500.
9. **`lib/receipts.ts`:** `nextReceiptNumber(tx, now)` runs exactly one statement through `tx.$queryRaw`:
   ```sql
   INSERT INTO "ReceiptCounter" ("year", "lastValue") VALUES ($1, 1)
   ON CONFLICT ("year") DO UPDATE SET "lastValue" = "ReceiptCounter"."lastValue" + 1
   RETURNING "lastValue"
   ```
   with `$1 = getLagosYear(now)`; format `PD-${year}-${String(lastValue).padStart(4, '0')}`. Also `buildReceiptPdf(order)` (below).
10. **Webhook (`POST /api/webhooks/paystack`):** `export const runtime = 'nodejs'`; read `await req.text()`; verify `x-paystack-signature` (401 if invalid); parse JSON; ignore any event other than `charge.success` (return 200); call `markOrderPaid(data.reference)`; return 200 on success or on the amount-mismatch path; return 500 if it throws so Paystack retries.
11. **Confirmation page (`/checkout/confirmation/[ref]`):** dynamic, `no-store`, `noindex`. Server component reads the order by `paystackRef` (`notFound()` if absent). If PENDING, render a client `ConfirmationPoller` that polls a read-only server action every 2 seconds for up to 15 seconds; if still PENDING, call a server action that runs `markOrderPaid(ref)` (which verifies with Paystack), then refresh. When PAID, show the confirmation per G19 and clear the cart. If still not paid after the fallback, show "We're confirming your payment" with the order reference and the contact details.
12. **Tokens (`lib/tokens.ts`):** `signReceiptToken(orderId, expiresAt)` = base64url of `${orderId}.${expiresAt}.${hmacSha256(RECEIPT_TOKEN_SECRET, orderId + '.' + expiresAt)}`; `verifyReceiptToken(token, orderId)` checks the signature with `timingSafeEqual`, expiry (90 days) and that the order id matches. Unit tests: valid, tampered, expired, wrong order.
13. **Receipt PDF:** `GET /api/receipts/[id]/pdf` (`runtime = 'nodejs'`): allow if `getAdminOrNull()` returns the admin, or a valid `?token=`; otherwise 401. Refuse (404) if the order has no `receiptNo`. PDF content per architecture 7.4: receipt number, Lagos date, items, subtotal, discount, delivery fee line with Paid/Unpaid, grand total (`total + deliveryFee`), payment method, business details and NAFDAC number from settings, footer note, and VOID or REFUNDED marking for CANCELLED or REFUNDED orders. Use `@react-pdf/renderer`.
14. **Emails (`lib/email.ts`, `lib/notifications.ts`):** `sendReceiptEmail(order)` (signed link, `from` = `RESEND_FROM_EMAIL`), `notifyAdmin(...)`. All failures are caught and `console.error`ed; they never throw into the caller.
15. **Paystack dashboard [HUMAN]:** set the test-mode webhook URL to `<preview-or-prod URL>/api/webhooks/paystack`.
16. **`scripts/test-concurrency.ts`:** against the **dev** database with an injected fake `verify`: (a) create one PENDING order and call `markOrderPaid` 25 times in parallel → exactly one receipt number, `promo.usedCount` +1, one claim; (b) create 20 PENDING orders and pay them in parallel while also creating 10 walk-in-style receipts through `nextReceiptNumber` in transactions → all 30 numbers unique and contiguous. Clean up created rows afterwards.

**Gate**
- [ ] A test-mode card payment ends with the order PAID, receipt `PD-<year>-0001` (on dev), a receipt email, an admin alert email, and a working PDF link.
- [ ] Replaying the same webhook payload 10 times changes nothing (no second number, no second email, no second promo increment).
- [ ] Wrong amount: the order stays PENDING and `needsAttention` is true. Webhook never arrives: the confirmation page fallback marks it paid. Item goes out of stock after payment: order PAID and flagged. Order cancelled then paid late: G5 behaviour.
- [ ] `test:concurrency` passes with no duplicate or skipped numbers.
- [ ] Tampered signature on the webhook returns 401. Tampered or expired PDF token returns 401. No Paystack script loads on any page (check the Network tab and CSP).
- [ ] Unit tests for pricing, transitions, tokens, signature, receipt format pass; verification commands pass.

---

## Phase 5: Operations, walk-in sales and analytics

**Read first:** architecture 6.4–6.8, 7.3, 7.5; G3, G4, G6, G14.

**Steps**

1. **Orders list (`/admin/orders`):** filters for status, source and date range (Lagos days); default view hides PENDING website orders; an "Awaiting payment" tab lists them with a **Verify with Paystack** button (calls `markOrderPaid`); highlight `needsAttention`; 25 per page; search by receipt number, email or `paystackRef`.
2. **Order detail (`/admin/orders/[id]`):** customer details, items, totals, receipt number and PDF link, notes (editable), `deliveryFee` and `deliveryFeePaid` (editable, naira input), status change dropdown showing only transitions allowed by `canTransition`, **Resend receipt email** button (`resendReceipt(orderId)` issues a fresh token and re-sends; only for orders with a `receiptNo` and a customer email). Items, subtotal, discount and total are read-only after PENDING. No delete button anywhere. CANCELLED and REFUNDED show VOID or REFUNDED labels. Clear `needsAttention` is a button that records a note.
3. **Walk-in sales (`/admin/walk-in`):** `WalkInForm` per G6: catalog lines (product and optional variant), custom lines (name, naira price, quantity), quantity, fixed discount, payment method (CASH, TRANSFER, POS), optional customer name and email. Server action (`requireAdmin()`, Zod, flow 7.3): in **one** `prisma.$transaction` call `nextReceiptNumber` and create the WALK_IN, PAID order with `receiptNo`, `paidAt`, `amountPaid`, item snapshots. Then show the receipt view with PDF download, print, and optional email (G18).
4. **Promos (`/admin/promos`):** code (stored uppercase, unique), type PERCENTAGE (whole number 1–100) or FIXED (naira → kobo), optional expiry (end of the chosen Lagos day), optional usage limit, active toggle, `usedCount` shown read-only. No delete.
5. **Dashboard (`/admin/dashboard`):** date filter (G3). KPI cards: revenue, orders, average order value. Revenue = sum of `total` for orders in PAID, PACKED, SHIPPED, DELIVERED plus `deliveryFee` where `deliveryFeePaid` is true (architecture 6.8). Charts with Recharts: website vs walk-in split, revenue by Lagos day, top products, top brands. **Out-of-stock list** (products out of stock per 6.3; merch is not included, G25). Count and link for `needsAttention` orders. All sums computed in SQL via `prisma.$queryRaw` as `bigint` (`SUM(...)::bigint`), grouped with `("paidAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date` (Prisma stores UTC `timestamp` values; converting from UTC first is required or days shift by two hours), converted with `Number()` after confirming values are safe integers. Recharts components are client components wrapped in a loading skeleton.
6. **Unit tests:** revenue calculation helper (fixtures covering each status, paid and unpaid delivery fee, cancelled and refunded excluded), average order value, date-range to Lagos-day boundaries.

**Gate**
- [ ] Run a full sale from checkout to DELIVERED through the allowed transitions; illegal transitions (for example PENDING → PAID by hand, PACKED → PENDING, any change on CANCELLED) are rejected by the server.
- [ ] Record a walk-in sale (catalog and custom lines) and void it; the receipt keeps its number and shows VOID.
- [ ] Dashboard totals equal a manual sum of the orders for the same range, including a paid delivery fee and excluding a refunded order.
- [ ] Promo: percentage and fixed codes apply at checkout; `usedCount` increments only after payment; an expired, inactive or exhausted code is refused.
- [ ] Orders with `needsAttention` are highlighted in the list and counted on the dashboard.
- [ ] Verification commands pass.

---

## Phase 6: Testing, performance, launch

**Read first:** planning section 7; architecture 9, 10; this file's section 1.

### 6.1 Test pass (record results in `TEST_REPORT.md`)

1. **Automated:** all unit tests and `test:concurrency` green.
2. **Payment flow:** end-to-end test-mode payment; replay the webhook many times (one receipt number, one promo increment).
3. **Failure cases:** wrong amount, missing webhook, transaction error (webhook returns 500 and Paystack retries), out-of-stock after payment, late payment after cancellation.
4. **Receipt year boundary:** run the receipt logic with `now` set to 31 Dec 23:30 and 1 Jan 00:30 Lagos time and confirm the counter row and numbering restart correctly (use the injectable `now`).
5. **Security:** anon-key REST access returns nothing on every table, `Merch` included; every `/admin` page, action and API route refuses signed-out requests; tampered or expired receipt token rejected; sign-up disabled; rate limits trigger on checkout, promo, enquiry and login; the honeypot silently drops bot submissions; webhook rejects bad signatures.
6. **Visibility:** an unpublished brand's products vanish from the hub, brand page, "Browse all", product URLs, sitemap and checkout validation, and its merch vanishes from its brand page (draft merch is never shown).
7. **Brand themes:** a pairing below 4.5:1 is rejected server-side.
8. **Cart:** price or stock changed in admin after items were added: the cart shows fresh values; unpublished items drop with a notice; checkout re-validates.
9. **Time rule:** `grep -rn "getFullYear" src` returns nothing outside `lib/time.ts` and its tests.
10. **Secrets:** `grep -rn "SERVICE_ROLE\|PAYSTACK_SECRET\|RECEIPT_TOKEN_SECRET\|RESEND_API_KEY" src` shows usage only in server-only modules, and none of these names appear in client bundles.
11. **Merch:** create a draft item (not visible), publish it (appears on the brand page without a redeploy), mark it out of stock (Buy disabled), unpublish its brand (merch gone), delete it (gone), and confirm a brand with no merch shows the fallback text. Confirm no merch appears in the cart, checkout, orders, sitemap or dashboard.

### 6.2 Performance, accessibility, SEO

1. Lighthouse on `/`, `/brands/dr-jiggles`, `/products/<a-real-slug>` under the **G24 rule** (mobile, median of 3, Accessibility/Best Practices/SEO = 100, Performance target 100 with floor 95 and a documented cause). If a score misses, fix the cause. If the cause is outside your control, stop and report it to the human.
2. Confirm no Paystack script loads on any page.
3. Run `npx @axe-core/cli` on the hub, a brand page, a product page, checkout and login. Zero violations.
4. Keyboard-only walkthrough (header, cart drawer, checkout, variant picker, "Browse all", merch Buy links). Check `prefers-reduced-motion` disables the glow.
5. Check Open Graph tags, `sitemap.xml`, `robots.txt`, Product JSON-LD (validate with Google's Rich Results Test **[HUMAN]**).
6. Test on a real phone over a slow connection **[HUMAN]**.

### 6.3 Production cutover

1. **[HUMAN]** Apply migrations to the **prod** Supabase project (`npm run db:deploy` with prod `DIRECT_URL`), re-run `scripts/verify-rls.sh` against prod, create the bucket `media` (public read only) and the prod admin user.
2. **[HUMAN]** In Vercel production env: prod Supabase values, **live** Paystack key, prod `NEXT_PUBLIC_SITE_URL`, `ADMIN_USER_ID` (prod), Resend, Upstash, `RECEIPT_TOKEN_SECRET` (new random 32+ bytes), `RESEND_FROM_EMAIL`. Never reuse dev secrets.
3. Run the seed against prod **[HUMAN]**, then replace all placeholder content: real settings, NAFDAC number, contacts, socials, brand images and colours, About, testimonials, Meet the Gang, legal text. `CONTENT_TODO.md` must be empty or explicitly accepted by the human.
4. **[HUMAN]** Set the **live** webhook URL in the Paystack dashboard. Production domain, HTTPS and Resend domain verified. Strong admin password set.
5. Make one real small live payment, confirm order PAID, receipt and emails, then mark the order REFUNDED and refund it in the Paystack dashboard. Do **not** delete it; it keeps the first receipt number and the sequence stays unbroken.
6. Confirm production runs on Supabase **Pro** and Vercel **Pro** (G9), and confirm database backups and plan limits **[HUMAN]**. A free-tier Supabase project pauses after inactivity, and Vercel Hobby is not for commercial use.
7. Create `README.md` covering setup, env vars, scripts, deployment, and the admin runbook (verify a pending payment, void a sale, resend a receipt, handle `needsAttention`).

**Gate (launch checklist):**
- [ ] Every item in 6.1 and 6.2 is green and documented in `TEST_REPORT.md`.
- [ ] Production cutover steps 1–6 are confirmed by the human.
- [ ] Verification commands pass on `main`; production deployment is live; tag `v1.0.0`.

---

## Appendix A: Final file manifest (must exist at the end)

```text
middleware.ts, vercel.json
prisma/schema.prisma, prisma/seed.ts, prisma/migrations/{init, enable_rls}
scripts/{verify-rls.sh, test-concurrency.ts}
src/app/(storefront)/{layout, page, loading, not-found, error}.tsx
src/app/(storefront)/{brands/[slug], products/[slug], news, news/[slug], checkout, checkout/confirmation/[ref], (static)/{about,contact,privacy,terms,cookies}}
src/app/admin/{login, page.tsx, (dashboard)/{layout, dashboard, brands, products, merch, posts, orders, orders/[id], walk-in, promos, enquiries, settings}}
src/app/api/{products/route.ts, webhooks/paystack/route.ts, receipts/[id]/pdf/route.ts}
src/app/{sitemap.ts, robots.ts}
src/actions/{uploads, brands, products, posts, settings, promos, orders, walk-in, enquiries, checkout, auth}.ts
src/components/storefront/{CartProvider, CartDrawer, ProductCard, BestSellers, VariantPicker, ThemeProvider, WholesaleForm, ConfirmationPoller}
src/components/admin/{ContrastColorPicker, WalkInForm, AnalyticsCharts, MoneyInput, ImageUploader, DataTable}
src/lib/{prisma, auth, paystack, orders, pricing, receipts, tokens, ratelimit, contrast, revalidation, cart, settings, time, money, slug, catalog, email, notifications}.ts
src/lib/supabase/{server, client, admin}.ts
CONTENT_TODO.md, TEST_REPORT.md, README.md, .env.example

# Brand Merchandise Component (added)
src/actions/merch.ts                          # createMerch, updateMerch, deleteMerch, merchSchema (Zod)
src/components/storefront/MerchSection.tsx    # MerchShelf (async), MerchCard, MerchSkeleton
src/components/admin/MerchForm.tsx            # Merch create/edit form (Brand dropdown, MoneyInput, ImageUploader)
```

## Appendix B: Nigerian states for checkout (36 + FCT)

Abia, Adamawa, Akwa Ibom, Anambra, Bauchi, Bayelsa, Benue, Borno, Cross River, Delta, Ebonyi, Edo, Ekiti, Enugu, Gombe, Imo, Jigawa, Kaduna, Kano, Katsina, Kebbi, Kogi, Kwara, Lagos, Nasarawa, Niger, Ogun, Ondo, Osun, Oyo, Plateau, Rivers, Sokoto, Taraba, Yobe, Zamfara, Federal Capital Territory (Abuja).

## Appendix C: Test matrix (minimum unit tests)

| Module | Must cover |
|---|---|
| `money` | Naira string to kobo without float drift; formatting with and without kobo digits |
| `time` | Lagos year at 31 Dec 23:30 and 1 Jan 00:30; day key; date formatting |
| `contrast` | Known ratios, AA threshold at exactly 4.5, text colour choice, the three G20 checks (pass and fail each), G17 placeholder palettes pass, invalid hex |
| `settings` | Socials schema accepts valid, rejects invalid, falls back on bad stored JSON; `buildWhatsAppLink` (plain number, `wa.me` URL, empty, too short, message encoding) |
| `slug` | Slugify, uniqueness suffixing, locked-when-published rule |
| `catalog` | Visibility (product and brand), `isOutOfStock`, effective price, "From" price, merch visibility (DRAFT hidden, PUBLISHED merch of an unpublished brand hidden), `MerchDTO` dates are ISO strings |
| `merch` | `merchSchema`: price integer bounds (0 and fractions rejected, max 2147483647), name and description limits, image URL prefix, status enum; naira to kobo for typical prices (for example "2500" and "2500.50") |
| `pricing` | Variants, sale prices, percentage rounding, fixed over subtotal, totals |
| `orders` | Full transition table, walk-in restrictions, no manual PAID |
| `paystack` | Signature valid, invalid, wrong length |
| `tokens` | Valid, tampered, expired, wrong order id |
| `receipts` | Number format and padding, rollover past 9999 |
| `dashboard` | Revenue statuses, paid delivery fee, exclusions, AOV, Lagos day boundaries |

## Appendix D: Definition of done (whole project)

The project is done only when: every phase gate is green; the scope file's every bullet is implemented and nothing outside it; all four documents plus this file match the code; Lighthouse is 100 across the board on the three audited pages; the production cutover is confirmed; and the human has signed off the Phase 6 report.

## Appendix E: Phase report template

```text
PHASE N REPORT
Branch/tag: phase-N / phase-N-complete
Steps completed: [list step numbers]
Files added or changed: [summary]
Gate results: [each gate item: PASS/FAIL with evidence]
Verification: typecheck PASS/FAIL, lint PASS/FAIL, test PASS/FAIL, build PASS/FAIL
Gap decisions used: [G-numbers]
Docs updated: [files and sections]
Open questions or blockers: [none | list]
Human actions needed next: [none | list]
```

## Appendix F: Stop-and-ask triggers

Stop and ask the human immediately if: a document conflicts with another or with this file; a step needs a library, env var, table or route not allowed here; a credential or content item is missing and blocks the step; a gate item cannot pass for a reason outside the code; Paystack, Supabase or Vercel behaviour differs from what the documents assume; or you are tempted to add anything not listed.
