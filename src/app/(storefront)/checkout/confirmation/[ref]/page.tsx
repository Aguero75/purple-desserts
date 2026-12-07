import { notFound } from "next/navigation";
import {
  CheckCircle as CheckCircle2,
  Clock as Clock3,
  Package,
  Receipt as ReceiptText,
} from "@phosphor-icons/react/ssr";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";
import { ConfirmationPoller } from "@/components/storefront/ConfirmationPoller";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function ConfirmationPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const order = await prisma.order.findUnique({
    where: { paystackRef: ref },
    include: { items: true },
  });
  if (!order) notFound();
  const paid = order.status === "PAID";
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      {paid ? (
        <>
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-4xl font-bold">Payment confirmed</h1>
          {order.receiptNo && <p className="mt-4 font-bold">{order.receiptNo}</p>}
        </>
      ) : (
        <>
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <Clock3 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold">Confirming payment</h1>
          <ConfirmationPoller paystackRef={ref} />
        </>
      )}
      <ul className="mt-8 space-y-2">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-royal-purple" aria-hidden="true" />
            <span>{item.nameSnapshot} × {item.quantity}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xl font-bold">Total: {formatNaira(order.total)}</p>
      <p className="mt-4 inline-flex items-center gap-2 text-sm text-ink-muted">
        <ReceiptText className="h-4 w-4" aria-hidden="true" />
        Reference: {ref}
      </p>
    </main>
  );
}
