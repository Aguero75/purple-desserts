import { notFound } from "next/navigation";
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
          <h1 className="text-4xl font-bold">Payment confirmed</h1>
          {order.receiptNo && <p className="mt-4 font-bold">{order.receiptNo}</p>}
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold">Confirming payment</h1>
          <ConfirmationPoller paystackRef={ref} />
        </>
      )}
      <ul className="mt-8 space-y-2">
        {order.items.map((item) => <li key={item.id}>{item.nameSnapshot} × {item.quantity}</li>)}
      </ul>
      <p className="mt-6 text-xl font-bold">Total: {formatNaira(order.total)}</p>
      <p className="mt-4 text-sm">Reference: {ref}</p>
    </main>
  );
}
