import Link from "next/link";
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

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const params = await searchParams;
  const presetValue = typeof params.range === "string" ? params.range : "30d";
  const preset = ["today", "7d", "30d", "month", "custom"].includes(presetValue) ? presetValue as "today" | "7d" | "30d" | "month" | "custom" : "30d";
  const from = typeof params.from === "string" ? params.from : undefined;
  const to = typeof params.to === "string" ? params.to : undefined;
  const source = params.source === "WEBSITE" || params.source === "WALK_IN" ? params.source : "";
  const range = getLagosDateRange(preset, new Date(), from, to);
  const [aggregate, dailyRows, sourceRows, topProducts, topBrands, attentionCount, outOfStock] = await Promise.all([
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
  const daily = dailyRows.map((row) => ({ day: new Date(row.day).toISOString().slice(0, 10), revenue: safeNumber(row.revenue) }));
  const sources = sourceRows.map((row) => ({ source: row.source, orders: safeNumber(row.orders), revenue: safeNumber(row.revenue) }));

  return (
    <div>
      <PageHeader title="Dashboard" />
      <form className="mb-6 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">Range<select name="range" defaultValue={preset} className="rounded border p-2"><option value="today">Today</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="month">This month</option><option value="custom">Custom</option></select></label>
        <label className="grid gap-1 text-sm">From<input name="from" type="date" defaultValue={from} className="rounded border p-2" /></label>
        <label className="grid gap-1 text-sm">To<input name="to" type="date" defaultValue={to} className="rounded border p-2" /></label>
        <label className="grid gap-1 text-sm">Source<select name="source" defaultValue={source} className="rounded border p-2"><option value="">All sales</option><option value="WEBSITE">Website</option><option value="WALK_IN">Walk-in</option></select></label>
        <button className="rounded border px-4 py-2">Apply</button>
      </form>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded border p-4"><p>Revenue</p><p className="text-2xl font-bold">{formatNaira(revenue)}</p></div>
        <div className="rounded border p-4"><p>Orders</p><p className="text-2xl font-bold">{orderCount}</p></div>
        <div className="rounded border p-4"><p>Average order value</p><p className="text-2xl font-bold">{formatNaira(average)}</p></div>
      </div>
      <Link href="/admin/orders?status=PAID" className="mb-6 inline-block rounded border border-amber-400 bg-amber-50 px-4 py-3 underline">
        {attentionCount} order(s) need attention
      </Link>
      <AnalyticsCharts daily={daily} sources={sources} />
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <section><h2 className="text-xl font-bold">Top products</h2><ol className="mt-3 list-decimal pl-5">{topProducts.map((item) => <li key={item.name}>{item.name} — {formatNaira(safeNumber(item.revenue))}</li>)}</ol></section>
        <section><h2 className="text-xl font-bold">Top brands</h2><ol className="mt-3 list-decimal pl-5">{topBrands.map((item) => <li key={item.name}>{item.name} — {formatNaira(safeNumber(item.revenue))}</li>)}</ol></section>
      </div>
      <section className="mt-8"><h2 className="text-xl font-bold">Out of stock</h2><ul className="mt-3 list-disc pl-5">{outOfStock.map((product) => <li key={product.id}>{product.name} ({product.brand.name})</li>)}</ul></section>
    </div>
  );
}
