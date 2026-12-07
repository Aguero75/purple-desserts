import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { setProductStock, deleteProduct } from "@/actions/products";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ActionNotice } from "@/components/admin/ActionNotice";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string; stock?: string }>;
}) {
  await requireAdmin();
  const [{ created, updated, stock }, products] = await Promise.all([
    searchParams,
    prisma.product.findMany({
      include: { brand: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      take: 25,
    }),
  ]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Products"
        subtitle="Manage catalog items, stock availability, and visibility."
        action={
          <Link
            className="inline-flex items-center justify-center rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-5 py-2 font-label text-label-lg transition-transform duration-state-change hover:scale-[1.02]"
            href="/admin/products/new"
          >
            New product
          </Link>
        }
      />

      <ActionNotice
        message={
          created === "1"
            ? "Product created successfully."
            : updated === "1"
              ? "Product updated successfully."
              : stock === "1"
                ? "Product stock updated."
                : undefined
        }
      />

      <div className="overflow-x-auto rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-lavender-eyebrow/30 bg-lavender-mist/60 font-label text-label-sm uppercase text-ink-muted">
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Brand</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lavender-tint font-body text-body-md">
            {products.map((product) => (
              <tr className="transition-colors hover:bg-lavender-mist/40" key={product.id}>
                <td className="p-3.5 font-label text-label-lg text-ink-purple">{product.name}</td>
                <td className="p-3.5 text-ink-muted">{product.brand.name}</td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      product.status === "PUBLISHED"
                        ? "bg-lavender-tint text-royal-purple"
                        : "bg-neutral-tint text-ink-muted"
                    }`}
                  >
                    {product.status}
                  </span>
                </td>
                <td className="p-3.5">
                  <form
                    action={async () => {
                      "use server";
                      await setProductStock(product.id, !product.inStock);
                      redirect("/admin/products?stock=1");
                    }}
                  >
                    <button
                      className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                        product.inStock
                          ? "bg-warm-cream text-ink-purple hover:bg-peach-box"
                          : "bg-pink-soft text-light-secondary hover:opacity-90"
                      }`}
                      type="submit"
                    >
                      {product.inStock ? "In stock" : "Out of stock"}
                    </button>
                  </form>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="rounded-full border border-royal-purple/30 bg-lavender-mist px-3.5 py-1 font-label text-label-sm text-royal-purple hover:bg-lavender-tint transition-colors"
                    >
                      Edit
                    </Link>
                    <ConfirmDialog
                      action={deleteProduct}
                      id={product.id}
                      label="Delete"
                      message="Delete this product permanently?"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
