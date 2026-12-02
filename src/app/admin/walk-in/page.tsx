import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { WalkInForm } from "@/components/admin/WalkInForm";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function WalkInPage() {
  await requireAdmin();
  const [products, recent] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED", brand: { published: true } },
      include: { variants: true },
      orderBy: { name: "asc" },
    }),
    prisma.order.findMany({ where: { source: "WALK_IN" }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, receiptNo: true, total: true, createdAt: true } }),
  ]);
  return (
    <div>
      <PageHeader title="Walk-in sales" />
      <WalkInForm products={products.map((product) => ({
        id: product.id,
        name: product.name,
        price: product.price,
        inStock: product.inStock,
        variants: product.variants.map((variant) => ({ id: variant.id, label: variant.label, price: variant.price, inStock: variant.inStock })),
      }))} />
      <section className="mt-10">
        <h2 className="text-xl font-bold">Recent walk-in receipts</h2>
        <ul className="mt-3 space-y-2">{recent.map((order) => <li key={order.id}><Link className="underline" href={`/admin/orders/${order.id}`}>{order.receiptNo} · {order.createdAt.toLocaleDateString()}</Link></li>)}</ul>
      </section>
    </div>
  );
}
