import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { AnalyticsCharts } from "@/components/admin/AnalyticsCharts";
import { formatNaira } from "@/lib/money";
import { getLagosDateRange } from "@/lib/analytics";

export const dynamic = "force-dynamic";

function safeNumber(value: bigint | number) {
  const number = Number(value);
  if (!Number.isSafeInteger(number)) throw new Error("Dashboard aggregate exceeds the safe integer range");
  return number;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const presetValue = typeof params.range === "string" ? params.range : "30d";
  const preset = ["today", "7d", "30d", "month", "custom"].includes(presetValue)
    ? (presetValue as "today" | "7d" | "30d" | "month" | "custom")
    : "30d";
  const from = typeof params.from === "string" ? params.from : undefined;
  const to = typeof params.to === "string" ? params.to : undefined;
  const source = params.source === "WEBSITE" || params.source === "WALK_IN" ? params.source : "";
  const range = getLagosDateRange(preset, new Date(), from, to);

  const [aggregate, dailyRows, sourceRows, topProducts, topBrands, attentionCount, outOfStock] =
    await Promise.all([
      prisma.$queryRaw<Array<{ revenue: bigint; orders: bigint }>>`
        SELECT
          COALESCE(SUM("total"::bigint + CASE WHEN "deliveryFeePaid" THEN "deliveryFee"::bigint ELSE 0::bigint END), 0)::bigint AS revenue,
          COUNT(*)::bigint AS orders
        FROM "Order"
        WHERE "status" IN ('PAID', 'PACKED', 'SHIPPED', 'DELIVERED')
          AND (${source} = '' OR "source"::text = ${source})
          AND "paidAt" >= ${range.start} AND "paidAt" < ${range.end}
      `,
      prisma.$queryRaw<Array<{ day: Date; revenue: bigint }>>`
        SELECT ("paidAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date AS day,
          SUM("total"::bigint + CASE WHEN "deliveryFeePaid" THEN "deliveryFee"::bigint ELSE 0::bigint END)::bigint AS revenue
        FROM "Order"
        WHERE "status" IN ('PAID', 'PACKED', 'SHIPPED', 'DELIVERED')
          AND (${source} = '' OR "source"::text = ${source})
          AND "paidAt" >= ${range.start} AND "paidAt" < ${range.end}
        GROUP BY day ORDER BY day
      `,
      prisma.$queryRaw<Array<{ source: string; orders: bigint; revenue: bigint }>>`
        SELECT "source"::text AS source, COUNT(*)::bigint AS orders,
          COALESCE(SUM("total"::bigint + CASE WHEN "deliveryFeePaid" THEN "deliveryFee"::bigint ELSE 0::bigint END), 0)::bigint AS revenue
        FROM "Order"
        WHERE "status" IN ('PAID', 'PACKED', 'SHIPPED', 'DELIVERED')
          AND (${source} = '' OR "source"::text = ${source})
          AND "paidAt" >= ${range.start} AND "paidAt" < ${range.end}
        GROUP BY "source"
      `,
      prisma.$queryRaw<Array<{ name: string; revenue: bigint }>>`
        SELECT oi."nameSnapshot" AS name, SUM(oi."priceSnapshot"::bigint * oi."quantity"::bigint)::bigint AS revenue
        FROM "OrderItem" oi JOIN "Order" o ON o.id = oi."orderId"
        WHERE oi."productId" IS NOT NULL AND o."status" IN ('PAID','PACKED','SHIPPED','DELIVERED')
          AND (${source} = '' OR o."source"::text = ${source})
          AND o."paidAt" >= ${range.start} AND o."paidAt" < ${range.end}
        GROUP BY oi."nameSnapshot" ORDER BY revenue DESC LIMIT 5
      `,
      prisma.$queryRaw<Array<{ name: string; revenue: bigint }>>`
        SELECT b."name" AS name, SUM(oi."priceSnapshot"::bigint * oi."quantity"::bigint)::bigint AS revenue
        FROM "OrderItem" oi JOIN "Order" o ON o.id = oi."orderId"
        JOIN "Product" p ON p.id = oi."productId" JOIN "Brand" b ON b.id = p."brandId"
        WHERE oi."productId" IS NOT NULL AND o."status" IN ('PAID','PACKED','SHIPPED','DELIVERED')
          AND (${source} = '' OR o."source"::text = ${source})
          AND o."paidAt" >= ${range.start} AND o."paidAt" < ${range.end}
        GROUP BY b."name" ORDER BY revenue DESC LIMIT 5
      `,
      prisma.order.count({ where: { needsAttention: true } }),
      prisma.product.findMany({
        where: {
          OR: [
            { inStock: false },
            { variants: { some: {} }, AND: { variants: { every: { inStock: false } } } },
          ],
        },
        include: { brand: true },
        orderBy: { name: "asc" },
        take: 10,
      }),
    ]);

  const revenue = safeNumber(aggregate[0]?.revenue ?? BigInt(0));
  const orderCount = safeNumber(aggregate[0]?.orders ?? BigInt(0));
  const average = orderCount ? Math.round(revenue / orderCount) : 0;
  const daily = dailyRows.map((row) => ({
    day: new Date(row.day).toISOString().slice(0, 10),
    revenue: safeNumber(row.revenue),
  }));
  const sources = sourceRows.map((row) => ({
    source: row.source,
    orders: safeNumber(row.orders),
    revenue: safeNumber(row.revenue),
  }));

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Dashboard"
        subtitle="Sales performance, order health, and inventory overview."
        action={
          <Link
            href="/admin/walk-in"
            className="inline-flex items-center justify-center rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-5 py-2 font-label text-label-lg transition-transform duration-state-change hover:scale-[1.02]"
          >
            New walk-in sale
          </Link>
        }
      />

      {/* Filter Bar */}
      <form className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-4 sm:p-5 shadow-sm flex flex-wrap items-end gap-3">
        <label className="grid gap-1 font-label text-label-sm uppercase text-ink-muted">
          Range
          <select
            name="range"
            defaultValue={preset}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="month">This month</option>
            <option value="custom">Custom</option>
          </select>
        </label>
        <label className="grid gap-1 font-label text-label-sm uppercase text-ink-muted">
          From
          <input
            name="from"
            type="date"
            defaultValue={from}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>
        <label className="grid gap-1 font-label text-label-sm uppercase text-ink-muted">
          To
          <input
            name="to"
            type="date"
            defaultValue={to}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>
        <label className="grid gap-1 font-label text-label-sm uppercase text-ink-muted">
          Source
          <select
            name="source"
            defaultValue={source}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          >
            <option value="">All sales</option>
            <option value="WEBSITE">Website</option>
            <option value="WALK_IN">Walk-in</option>
          </select>
        </label>
        <button className="rounded-full bg-royal-purple px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors">
          Apply
        </button>
      </form>

      {/* KPI Cards */}
      <div className="grid gap-gutter-lg sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-1">
          <p className="font-label text-label-sm uppercase text-ink-muted">Revenue</p>
          <p className="font-headline text-headline-lg-mobile md:text-headline-md text-royal-purple tabular-nums">
            {formatNaira(revenue)}
          </p>
        </div>
        <div className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-1">
          <p className="font-label text-label-sm uppercase text-ink-muted">Orders</p>
          <p className="font-headline text-headline-lg-mobile md:text-headline-md text-royal-purple tabular-nums">
            {orderCount}
          </p>
        </div>
        <div className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-1">
          <p className="font-label text-label-sm uppercase text-ink-muted">Average order value</p>
          <p className="font-headline text-headline-lg-mobile md:text-headline-md text-royal-purple tabular-nums">
            {formatNaira(average)}
          </p>
        </div>
      </div>

      {/* Attention Banner */}
      <Link
        href="/admin/orders?status=PAID"
        className={`flex items-center justify-between gap-4 rounded-xl border px-5 py-4 transition-colors ${
          attentionCount > 0
            ? "border-peach-box bg-warm-cream text-ink-purple hover:bg-peach-tint"
            : "border-lavender-eyebrow/30 bg-lavender-tint text-ink-purple hover:bg-lavender-soft"
        }`}
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
          <span className="font-label text-label-lg">
            {attentionCount} order(s) need attention
          </span>
        </div>
        <ArrowRight className="w-4 h-4 text-royal-purple shrink-0" aria-hidden="true" />
      </Link>

      {/* Charts */}
      <AnalyticsCharts daily={daily} sources={sources} />

      {/* Top Products & Top Brands */}
      <div className="grid gap-gutter-lg xl:grid-cols-2">
        <section className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm">
          <h2 className="font-headline text-title-lg text-ink-purple">Top products</h2>
          {topProducts.length === 0 ? (
            <p className="mt-3 font-body text-body-sm text-ink-muted">No paid product sales in this range.</p>
          ) : (
            <ol className="mt-4 divide-y divide-lavender-tint">
              {topProducts.map((item, idx) => (
                <li key={item.name} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-body text-body-md text-ink-purple">
                    <span className="font-label text-label-sm text-ink-muted mr-2">{idx + 1}.</span>
                    {item.name}
                  </span>
                  <span className="font-headline text-title-md text-royal-purple tabular-nums">
                    {formatNaira(safeNumber(item.revenue))}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm">
          <h2 className="font-headline text-title-lg text-ink-purple">Top brands</h2>
          {topBrands.length === 0 ? (
            <p className="mt-3 font-body text-body-sm text-ink-muted">No paid brand sales in this range.</p>
          ) : (
            <ol className="mt-4 divide-y divide-lavender-tint">
              {topBrands.map((item, idx) => (
                <li key={item.name} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-body text-body-md text-ink-purple">
                    <span className="font-label text-label-sm text-ink-muted mr-2">{idx + 1}.</span>
                    {item.name}
                  </span>
                  <span className="font-headline text-title-md text-royal-purple tabular-nums">
                    {formatNaira(safeNumber(item.revenue))}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {/* Out of stock */}
      <section className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-headline text-title-lg text-ink-purple">Out of stock</h2>
          <Link
            href="/admin/products"
            className="font-label text-label-md text-royal-purple underline underline-offset-4 hover:text-light-secondary"
          >
            Manage products
          </Link>
        </div>
        {outOfStock.length === 0 ? (
          <p className="mt-3 font-body text-body-sm text-ink-muted">All products are currently in stock.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {outOfStock.map((product) => (
              <li
                key={product.id}
                className="rounded-full bg-pink-soft px-3.5 py-1.5 font-label text-label-sm text-light-secondary"
              >
                {product.name} ({product.brand.name})
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
