import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { formatNaira } from "@/lib/money";
import { verifyOrderPayment } from "@/actions/orders";
import { redirect } from "next/navigation";
import { ActionError } from "@/components/admin/ActionError";
import { ActionNotice } from "@/components/admin/ActionNotice";

export const dynamic = "force-dynamic";
const statuses = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const awaiting = params.tab === "awaiting";
  const error = typeof params.error === "string" ? params.error : undefined;
  const verified = params.verified === "1";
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
  if (search) {
    where.OR = [
      { receiptNo: { contains: search, mode: "insensitive" } },
      { customerEmail: { contains: search, mode: "insensitive" } },
      { paystackRef: { contains: search, mode: "insensitive" } },
    ];
  }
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
    <div className="flex flex-col gap-gutter-md">
      <PageHeader title="Orders" subtitle="Track website and walk-in orders, receipts, and payments." />

      <ActionError message={error} />
      <ActionNotice
        message={verified ? "Payment verified successfully." : undefined}
      />

      <nav className="flex flex-wrap gap-2" aria-label="Order views">
        <Link
          className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
            !awaiting
              ? "bg-royal-purple text-light-on-primary"
              : "bg-light-surface-container-lowest text-ink-purple border border-lavender-eyebrow/40 hover:bg-lavender-tint"
          }`}
          href="/admin/orders"
        >
          All orders
        </Link>
        <Link
          className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
            awaiting
              ? "bg-royal-purple text-light-on-primary"
              : "bg-light-surface-container-lowest text-ink-purple border border-lavender-eyebrow/40 hover:bg-lavender-tint"
          }`}
          href="/admin/orders?tab=awaiting"
        >
          Awaiting payment
        </Link>
      </nav>

      <form className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-4 shadow-sm flex flex-wrap items-end gap-2.5">
        {awaiting && <input type="hidden" name="tab" value="awaiting" />}
        <input
          name="search"
          defaultValue={search}
          placeholder="Receipt, email or Paystack ref"
          className="flex-1 min-w-48 rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        {!awaiting && (
          <>
            <select
              name="status"
              defaultValue={status}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple"
            >
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <select
              name="source"
              defaultValue={source}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple"
            >
              <option value="">All sources</option>
              <option value="WEBSITE">Website</option>
              <option value="WALK_IN">Walk-in</option>
            </select>
            <input
              type="date"
              name="from"
              defaultValue={dateFrom}
              aria-label="From Lagos date"
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple"
            />
            <input
              type="date"
              name="to"
              defaultValue={dateTo}
              aria-label="To Lagos date"
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple"
            />
          </>
        )}
        <button className="rounded-full bg-royal-purple px-5 py-2.5 font-label text-label-md text-light-on-primary hover:bg-royal-purple-bright transition-colors">
          Filter
        </button>
      </form>

      {count === 0 ? (
        <div className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-8 text-center">
          <p className="font-body text-body-md text-ink-muted">No orders found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest shadow-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-lavender-eyebrow/30 bg-lavender-mist/60 font-label text-label-sm uppercase text-ink-muted">
                <th className="p-3.5">Receipt / reference</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Source</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-lavender-tint font-body text-body-md">
              {orders.map((order) => (
                <tr
                  className={`transition-colors hover:bg-lavender-mist/40 ${
                    order.needsAttention ? "bg-warm-cream" : ""
                  }`}
                  key={order.id}
                >
                  <td className="p-3.5">
                    <Link
                      className="font-label text-label-md text-royal-purple underline underline-offset-4 hover:text-light-secondary"
                      href={`/admin/orders/${order.id}`}
                    >
                      {order.receiptNo ?? order.paystackRef ?? order.id}
                    </Link>
                  </td>
                  <td className="p-3.5 text-ink-purple">
                    {order.customerEmail ?? order.customerName ?? "Guest"}
                  </td>
                  <td className="p-3.5">
                    <span className="rounded-full bg-lavender-tint px-2.5 py-1 font-label text-label-sm text-royal-purple">
                      {order.source}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className="rounded-full bg-neutral-tint px-2.5 py-1 font-label text-label-sm text-ink-purple">
                      {order.status}
                    </span>
                  </td>
                  <td className="p-3.5 font-headline text-title-md text-ink-purple tabular-nums">
                    {formatNaira(order.total)}
                  </td>
                  <td className="p-3.5 text-ink-muted">{order.createdAt.toLocaleDateString()}</td>
                  <td className="p-3.5">
                    {awaiting && (
                      <form
                        action={async () => {
                          "use server";
                          const result = await verifyOrderPayment(order.id);
                          if (!result.ok) {
                            redirect(`/admin/orders?tab=awaiting&error=${encodeURIComponent(result.error)}`);
                          }
                          redirect("/admin/orders?verified=1");
                        }}
                      >
                        <button className="rounded-full bg-bubblegum-pink px-3.5 py-1.5 font-label text-label-sm text-on-bubblegum-pink hover:opacity-90">
                          Verify with Paystack
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between font-body text-body-sm text-ink-muted">
        <p>
          Page {page} of {Math.max(1, Math.ceil(count / 25))}
        </p>
        <div className="flex gap-3">
          {page > 1 && (
            <Link
              className="rounded-full border border-lavender-eyebrow/40 bg-light-surface px-4 py-1.5 font-label text-label-sm text-royal-purple hover:bg-lavender-tint"
              href={`/admin/orders?page=${page - 1}${awaiting ? "&tab=awaiting" : ""}`}
            >
              Previous
            </Link>
          )}
          {page * 25 < count && (
            <Link
              className="rounded-full border border-lavender-eyebrow/40 bg-light-surface px-4 py-1.5 font-label text-label-sm text-royal-purple hover:bg-lavender-tint"
              href={`/admin/orders?page=${page + 1}${awaiting ? "&tab=awaiting" : ""}`}
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
