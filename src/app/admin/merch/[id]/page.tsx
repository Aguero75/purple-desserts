import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateMerch } from "@/actions/merch";
import { PageHeader } from "@/components/admin/PageHeader";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function EditMerchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const [item, brands] = await Promise.all([
    prisma.merch.findUnique({ where: { id } }),
    prisma.brand.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!item) notFound();

  async function save(formData: FormData) {
    "use server";
    const result = await updateMerch(id, {
      brandId: String(formData.get("brandId")),
      name: String(formData.get("name")),
      description: String(formData.get("description")),
      price: String(formData.get("price")),
      imageUrl: String(formData.get("imageUrl")),
      inStock: formData.get("inStock") === "on",
      status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    });
    if (result.ok) redirect("/admin/merch?updated=1");
    const message = Object.values(result.errors).flat()[0] ?? "Please check the merch details.";
    redirect(`/admin/merch/${id}?error=${encodeURIComponent(message)}`);
  }

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <div>
        <Link
          href="/admin/merch"
          className="inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-light-surface px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to merch</span>
        </Link>
      </div>

      <PageHeader title={`Edit merch: ${item.name}`} />

      <form
        action={save}
        className="grid gap-gutter-md rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm"
      >
        <ActionError message={error} />
        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Brand
          <select
            name="brandId"
            required
            defaultValue={item.brandId}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          >
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Name
          <input
            name="name"
            required
            minLength={1}
            maxLength={120}
            defaultValue={item.name}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>

        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Description
          <textarea
            name="description"
            required
            maxLength={2000}
            rows={4}
            defaultValue={item.description}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>

        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Price (₦)
          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={(item.price / 100).toString()}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>

        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-ink-purple">Image</span>
          <ImageUploader name="imageUrl" defaultValue={item.imageUrl} />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 font-label text-label-md text-ink-purple">
            <input name="inStock" type="checkbox" defaultChecked={item.inStock} />
            In stock
          </label>
          <select
            name="status"
            defaultValue={item.status}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-ink-purple"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>

        <div>
          <button
            className="rounded-full bg-royal-purple px-6 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors"
            type="submit"
          >
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
