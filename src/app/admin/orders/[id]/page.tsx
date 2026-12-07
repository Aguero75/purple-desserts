import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { MoneyInput } from "@/components/admin/MoneyInput";
import { canTransition, ORDER_TRANSITIONS } from "@/lib/orders";
import { formatNaira } from "@/lib/money";
import { clearOrderAttention, resendReceipt, transitionOrder, updateOrderDetailsFromForm } from "@/actions/orders";
import { PrintButton } from "@/components/admin/PrintButton";
import { ActionError } from "@/components/admin/ActionError";
import { ActionNotice } from "@/components/admin/ActionNotice";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error, notice }] = await Promise.all([params, searchParams]);
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();
  const allowed = ORDER_TRANSITIONS[order.status].filter((next) => canTransition(order, next));

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title={`Order ${order.receiptNo ?? order.paystackRef ?? order.id}`} />
      <ActionError message={error} />
      <ActionNotice
        message={
          notice === "walkInCreated"
            ? "Walk-in sale recorded and receipt created."
            : notice === "attentionCleared"
              ? "Order attention flag cleared."
              : notice === "receiptSent"
                ? "Receipt email sent successfully."
                : notice === "statusUpdated"
                  ? "Order status updated successfully."
                  : notice === "detailsSaved"
                    ? "Delivery details and notes saved."
                    : undefined
        }
      />
      {order.needsAttention && (
        <div className="mb-6 rounded border border-amber-400 bg-amber-50 p-4">
          <p className="font-bold">Needs attention</p>
          <form action={async () => {
            "use server";
            const result = await clearOrderAttention(order.id);
            if (!result.ok) redirect(`/admin/orders/${order.id}?error=${encodeURIComponent(result.error)}`);
            redirect(`/admin/orders/${order.id}?notice=attentionCleared`);
          }} className="mt-2">
            <button className="underline">Clear attention flag (records note)</button>
          </form>
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded border p-4">
          <h2 className="font-bold">Customer</h2>
          <p>{order.customerName ?? "Guest"}</p><p>{order.customerEmail}</p><p>{order.customerPhone}</p>
          <p>{order.deliveryAddress}</p><p>{order.deliveryState}</p>
          <p className="mt-3">Source: {order.source}</p><p>Status: {order.status}</p>
          {order.status === "CANCELLED" && <p className="font-bold text-red-700">VOID</p>}
          {order.status === "REFUNDED" && <p className="font-bold text-red-700">REFUNDED</p>}
        </section>
        <section className="rounded border p-4">
          <h2 className="font-bold">Payment and receipt</h2>
          <p>Payment method: {order.paymentMethod ?? "—"}</p>
          <p>Paid at: {order.paidAt?.toLocaleString() ?? "—"}</p>
          <p>Receipt: {order.receiptNo ?? "Not assigned"}</p>
          {order.receiptNo && <><Link className="mt-3 inline-block underline" href={`/api/receipts/${order.id}/pdf`}>Download receipt PDF</Link><PrintButton /></>}
          {order.receiptNo && order.customerEmail && (
            <form action={async () => {
              "use server";
              const result = await resendReceipt(order.id);
              if (!result.ok) redirect(`/admin/orders/${order.id}?error=${encodeURIComponent(result.error)}`);
              redirect(`/admin/orders/${order.id}?notice=receiptSent`);
            }} className="mt-3">
              <button className="underline">Resend receipt email</button>
            </form>
          )}
        </section>
      </div>

      <section className="mt-6 rounded border p-4">
        <h2 className="font-bold">Items</h2>
        <ul className="mt-3 divide-y">
          {order.items.map((item) => (
            <li className="flex justify-between gap-4 py-2" key={item.id}>
              <span>{item.nameSnapshot} × {item.quantity}</span>
              <span>{formatNaira(item.priceSnapshot * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p>Subtotal: {formatNaira(order.subtotal)}</p>
        <p>Discount: {formatNaira(order.discount)}</p>
        <p className="font-bold">Order total: {formatNaira(order.total)}</p>
        <p>Delivery: {formatNaira(order.deliveryFee)} — {order.deliveryFeePaid ? "Paid" : "Unpaid"}</p>
        <p className="font-bold">Grand total: {formatNaira(order.total + order.deliveryFee)}</p>
      </section>

      {allowed.length > 0 && (
        <section className="mt-6 rounded border p-4">
          <h2 className="font-bold">Change status</h2>
          <form action={async (formData: FormData) => {
            "use server";
            const result = await transitionOrder(order.id, String(formData.get("status")));
            if (!result.ok) redirect(`/admin/orders/${order.id}?error=${encodeURIComponent(result.error)}`);
            redirect(`/admin/orders/${order.id}?notice=statusUpdated`);
          }} className="mt-3 flex gap-3">
            <select name="status" className="rounded border p-2">{allowed.map((status) => <option key={status} value={status}>{status}</option>)}</select>
            <button className="rounded bg-purple-700 px-4 py-2 text-white">Update status</button>
          </form>
        </section>
      )}

      <section className="mt-6 rounded border p-4">
        <h2 className="font-bold">Delivery and notes</h2>
        <form action={async (formData: FormData) => {
          "use server";
          const result = await updateOrderDetailsFromForm(order.id, formData);
          if (!result.ok) redirect(`/admin/orders/${order.id}?error=${encodeURIComponent(result.error)}`);
          redirect(`/admin/orders/${order.id}?notice=detailsSaved`);
        }} className="mt-3 grid gap-3">
          <label>Delivery fee (naira)<MoneyInput name="deliveryFee" defaultValue={order.deliveryFee} /></label>
          <label className="flex items-center gap-2"><input name="deliveryFeePaid" type="checkbox" defaultChecked={order.deliveryFeePaid} /> Delivery fee paid</label>
          <textarea name="notes" defaultValue={order.notes ?? ""} rows={5} className="rounded border p-3" placeholder="Internal notes" />
          <button className="rounded border px-4 py-2">Save delivery and notes</button>
        </form>
      </section>
    </div>
  );
}
