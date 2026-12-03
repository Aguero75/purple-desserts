import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { WalkInForm } from "@/components/admin/WalkInForm";

export const dynamic = "force-dynamic";

export default async function WalkInPage() {
  await requireAdmin();
  const [products, recent] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED", brand: { published: true } },
      include: { variants: true },
      orderBy: { name: "asc" },
    }),
    prisma.order.findMany({
      where: { source: "WALK_IN" },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, receiptNo: true, total: true, createdAt: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Walk-in sales"
        subtitle="Record in-person sales and generate instant receipts."
      />

      <div className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm">
        <WalkInForm
          products={products.map((product) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            inStock: product.inStock,
            variants: product.variants.map((variant) => ({
              id: variant.id,
              label: variant.label,
              price: variant.price,
              inStock: variant.inStock,
            })),
          }))}
        />
      </div>

      <section className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 className="font-headline text-title-lg text-ink-purple">Recent walk-in receipts</h2>
        {recent.length === 0 ? (
          <p className="mt-3 font-body text-body-sm text-ink-muted">No walk-in receipts yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-lavender-tint">
            {recent.map((order) => (
              <li key={order.id} className="py-2.5">
                <Link
                  className="font-label text-label-md text-royal-purple underline underline-offset-4 hover:text-light-secondary"
                  href={`/admin/orders/${order.id}`}
                >
                  {order.receiptNo} · {order.createdAt.toLocaleDateString()}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
