import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveProduct } from "@/actions/products";
import { PageHeader } from "@/components/admin/PageHeader";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const [product, brands] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { variants: true } }),
    prisma.brand.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();

  async function update(formData: FormData) {
    "use server";
    const imageUrl = String(formData.get("imageUrl") ?? "").trim();
    const result = await saveProduct(
      {
        brandId: String(formData.get("brandId")),
        name: String(formData.get("name")),
        slug: String(formData.get("slug")),
        description: String(formData.get("description")),
        price: Math.round(Number(formData.get("price")) * 100),
        salePrice: formData.get("salePrice")
          ? Math.round(Number(formData.get("salePrice")) * 100)
          : null,
        images: imageUrl ? [imageUrl] : [],
        isBestSeller: formData.get("isBestSeller") === "on",
        sortOrder: Number(formData.get("sortOrder") || 0),
        inStock: formData.get("inStock") === "on",
        status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
        variants: product!.variants.map((v) => ({
          id: v.id,
          label: v.label,
          price: v.price,
          salePrice: v.salePrice,
          inStock: v.inStock,
          sortOrder: v.sortOrder,
        })),
      },
      id,
    );
    if (result.ok) redirect("/admin/products?updated=1");
    const message = Object.values(result.errors).flat()[0] ?? "Please check the product details.";
    redirect(`/admin/products/${id}?error=${encodeURIComponent(message)}`);
  }

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-light-surface px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to products</span>
        </Link>
      </div>

      <PageHeader title={`Edit product: ${product.name}`} />

      <form
        action={update}
        className="grid gap-gutter-md rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm"
      >
        <ActionError message={error} />
        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Brand
          <select
            name="brandId"
            required
            defaultValue={product.brandId}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          >
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-gutter-md sm:grid-cols-2">
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Name
            <input
              name="name"
              required
              defaultValue={product.name}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Slug
            <input
              name="slug"
              required
              defaultValue={product.slug}
              readOnly={product.status === "PUBLISHED"}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple read-only:bg-neutral-tint read-only:text-ink-muted"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Description
          <textarea
            name="description"
            required
            rows={4}
            defaultValue={product.description}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>

        <div className="grid gap-gutter-md sm:grid-cols-3">
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Price (₦)
            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              required
              defaultValue={(product.price / 100).toString()}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Sale price (₦, optional)
            <input
              name="salePrice"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={product.salePrice ? (product.salePrice / 100).toString() : ""}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Sort order
            <input
              name="sortOrder"
              type="number"
              min="0"
              defaultValue={product.sortOrder}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
            />
          </label>
        </div>

        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-ink-purple">Product image</span>
          <ImageUploader name="imageUrl" defaultValue={product.images[0] ?? ""} />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 font-label text-label-md text-ink-purple">
            <input name="isBestSeller" type="checkbox" defaultChecked={product.isBestSeller} />
            Best seller
          </label>
          <label className="flex items-center gap-2 font-label text-label-md text-ink-purple">
            <input name="inStock" type="checkbox" defaultChecked={product.inStock} />
            In stock
          </label>
          <select
            name="status"
            defaultValue={product.status}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-ink-purple"
          >
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED</option>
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
