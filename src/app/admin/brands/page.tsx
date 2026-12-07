import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteBrand } from "@/actions/brands";
import { ActionNotice } from "@/components/admin/ActionNotice";

export const dynamic = "force-dynamic";

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string }>;
}) {
  await requireAdmin();
  const [{ created, updated }, brands] = await Promise.all([
    searchParams,
    prisma.brand.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      take: 25,
    }),
  ]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Brands"
        subtitle="Manage Purple Desserts brand worlds and ordering."
        action={
          <Link
            className="inline-flex items-center justify-center rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-5 py-2 font-label text-label-lg transition-transform duration-state-change hover:scale-[1.02]"
            href="/admin/brands/new"
          >
            New brand
          </Link>
        }
      />

      <ActionNotice
        message={
          created === "1"
            ? "Brand created successfully."
            : updated === "1"
              ? "Brand updated successfully."
              : undefined
        }
      />

      <div className="overflow-x-auto rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-lavender-eyebrow/30 bg-lavender-mist/60 font-label text-label-sm uppercase text-ink-muted">
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Order</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lavender-tint font-body text-body-md">
            {brands.map((brand) => (
              <tr className="transition-colors hover:bg-lavender-mist/40" key={brand.id}>
                <td className="p-3.5">
                  <Link
                    className="font-label text-label-lg text-royal-purple underline underline-offset-4 hover:text-light-secondary"
                    href={`/admin/brands/${brand.id}`}
                  >
                    {brand.name}
                  </Link>
                </td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      brand.published
                        ? "bg-lavender-tint text-royal-purple"
                        : "bg-neutral-tint text-ink-muted"
                    }`}
                  >
                    {brand.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="p-3.5 text-ink-muted tabular-nums">{brand.sortOrder}</td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/brands/${brand.id}`}
                      className="rounded-full border border-royal-purple/30 bg-lavender-mist px-3.5 py-1 font-label text-label-sm text-royal-purple hover:bg-lavender-tint transition-colors"
                    >
                      Edit
                    </Link>
                    <ConfirmDialog
                      action={deleteBrand}
                      id={brand.id}
                      label="Delete"
                      message="Delete this brand permanently? Its merchandise will also be removed."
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
