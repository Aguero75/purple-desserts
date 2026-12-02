import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { formatNaira } from "@/lib/money";
import { verifyOrderPayment } from "@/actions/orders";

export const dynamic = "force-dynamic";
const statuses = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const params = await searchParams;
  const awaiting = params.tab === "awaiting";
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const status = typeof params.status === "string" && statuses.includes(params.status) ? params.status : "";
  const source = params.source === "WEBSITE" || params.source === "WALK_IN" ? params.source : "";
  const dateFrom = typeof params.from === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.from) ? params.from : "";
  const dateTo = typeof params.to === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.to) ? params.to : "";
  const page = Math.max(1, Number(params.page) || 1);
  const where: Record<string, unknown> = {};
  if (awaiting) {
    where.status = "PENDING";
    where.source = "WEBSITE";
  } else {
    if (status) where.status = status;
    else where.NOT = { status: "PENDING", source: "WEBSITE" };
    if (source) where.source = source;
  }
  if (search) where.OR = [
    { receiptNo: { contains: search, mode: "insensitive" } },
    { customerEmail: { contains: search, mode: "insensitive" } },
    { paystackRef: { contains: search, mode: "insensitive" } },
  ];
  if (dateFrom || dateTo) {
    const createdAt: { gte?: Date; lt?: Date } = {};
    if (dateFrom) createdAt.gte = new Date(`${dateFrom}T00:00:00+01:00`);
    if (dateTo) {
      const end = new Date(`${dateTo}T00:00:00+01:00`);
      end.setUTCDate(end.getUTCDate() + 1);
      createdAt.lt = end;
    }
    where.createdAt = createdAt;
  }
  const [orders, count] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 25, take: 25 }),
    prisma.order.count({ where }),
  ]);
  return (
    <div>
      <PageHeader title="Orders" />
      <nav className="mb-5 flex gap-4" aria-label="Order views">
        <Link className={!awaiting ? "font-bold underline" : "underline"} href="/admin/orders">All orders</Link>
        <Link className={awaiting ? "font-bold underline" : "underline"} href="/admin/orders?tab=awaiting">Awaiting payment</Link>
      </nav>
      <form className="mb-5 flex flex-wrap gap-2">
        {awaiting && <input type="hidden" name="tab" value="awaiting" />}
        <input name="search" defaultValue={search} placeholder="Receipt, email or Paystack ref" className="rounded border p-2" />
        {!awaiting && <>
          <select name="status" defaultValue={status} className="rounded border p-2"><option value="">All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select>
          <select name="source" defaultValue={source} className="rounded border p-2"><option value="">All sources</option><option value="WEBSITE">Website</option><option value="WALK_IN">Walk-in</option></select>
          <input type="date" name="from" defaultValue={dateFrom} aria-label="From Lagos date" className="rounded border p-2" />
          <input type="date" name="to" defaultValue={dateTo} aria-label="To Lagos date" className="rounded border p-2" />
        </>}
        <button className="rounded border px-4">Filter</button>
      </form>
      {count === 0 ? <p>No orders found.</p> : (
        <div className="overflow-x-auto rounded border">
          <table className="w-full text-left">
            <thead><tr className="border-b"><th className="p-3">Receipt / reference</th><th>Customer</th><th>Source</th><th>Status</th><th>Total</th><th>Date</th><th /></tr></thead>
            <tbody>{orders.map((order) => (
              <tr className={`border-b ${order.needsAttention ? "bg-amber-50" : ""}`} key={order.id}>
                <td className="p-3"><Link className="underline" href={`/admin/orders/${order.id}`}>{order.receiptNo ?? order.paystackRef ?? order.id}</Link></td>
                <td>{order.customerEmail ?? order.customerName ?? "Guest"}</td><td>{order.source}</td><td>{order.status}</td>
                <td>{formatNaira(order.total)}</td><td>{order.createdAt.toLocaleDateString()}</td>
                <td>{awaiting && <form action={async () => { "use server"; await verifyOrderPayment(order.id); }}><button className="underline">Verify with Paystack</button></form>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex justify-between">
        <p>Page {page} of {Math.max(1, Math.ceil(count / 25))}</p>
        <div className="flex gap-3">
          {page > 1 && <Link className="underline" href={`/admin/orders?page=${page - 1}${awaiting ? "&tab=awaiting" : ""}`}>Previous</Link>}
          {page * 25 < count && <Link className="underline" href={`/admin/orders?page=${page + 1}${awaiting ? "&tab=awaiting" : ""}`}>Next</Link>}
        </div>
      </div>
    </div>
  );
}
