import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteMerch } from "@/actions/merch";
import { ActionNotice } from "@/components/admin/ActionNotice";

export const dynamic = "force-dynamic";

export default async function MerchPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string }>;
}) {
  await requireAdmin();
  const [{ created, updated }, items] = await Promise.all([
    searchParams,
    prisma.merch.findMany({
      include: { brand: true },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      take: 25,
    }),
  ]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Merchandise"
        subtitle="Manage brand merchandise items and pricing."
        action={
          <Link
            className="inline-flex items-center justify-center rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-5 py-2 font-label text-label-lg transition-transform duration-state-change hover:scale-[1.02]"
            href="/admin/merch/new"
          >
            New merch
          </Link>
        }
      />

      <ActionNotice
        message={
          created === "1"
            ? "Merch created successfully."
            : updated === "1"
              ? "Merch updated successfully."
              : undefined
        }
      />

      <div className="overflow-x-auto rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-lavender-eyebrow/30 bg-lavender-mist/60 font-label text-label-sm uppercase text-ink-muted">
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Brand</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lavender-tint font-body text-body-md">
            {items.map((item) => (
              <tr className="transition-colors hover:bg-lavender-mist/40" key={item.id}>
                <td className="p-3.5 font-label text-label-lg text-ink-purple">{item.name}</td>
                <td className="p-3.5 text-ink-muted">{item.brand.name}</td>
                <td className="p-3.5 font-headline text-title-md text-royal-purple tabular-nums">
                  {formatNaira(item.price)}
                </td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      item.status === "PUBLISHED"
                        ? "bg-lavender-tint text-royal-purple"
                        : "bg-neutral-tint text-ink-muted"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      item.inStock
                        ? "bg-warm-cream text-ink-purple"
                        : "bg-pink-soft text-light-secondary"
                    }`}
                  >
                    {item.inStock ? "In stock" : "Out of stock"}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/merch/${item.id}`}
                      className="rounded-full border border-royal-purple/30 bg-lavender-mist px-3.5 py-1 font-label text-label-sm text-royal-purple hover:bg-lavender-tint transition-colors"
                    >
                      Edit
                    </Link>
                    <ConfirmDialog
                      action={deleteMerch}
                      id={item.id}
                      label="Delete"
                      message="Remove this merch item permanently?"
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
