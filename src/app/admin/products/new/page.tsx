import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveProduct } from "@/actions/products";
import { PageHeader } from "@/components/admin/PageHeader";
import { ImageUploader } from "@/components/admin/ImageUploader";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();
  const brands = await prisma.brand.findMany({ orderBy: { sortOrder: "asc" } });
  async function create(formData: FormData) {
    "use server";
    await saveProduct({
      brandId: String(formData.get("brandId")),
      name: String(formData.get("name")),
      slug: String(formData.get("slug")),
      description: String(formData.get("description")),
      price: Math.round(Number(formData.get("price")) * 100),
      salePrice: formData.get("salePrice") ? Math.round(Number(formData.get("salePrice")) * 100) : null,
      images: formData.get("imageUrl") ? [String(formData.get("imageUrl"))] : [],
      isBestSeller: formData.get("isBestSeller") === "on",
      sortOrder: Number(formData.get("sortOrder") || 0),
      inStock: formData.get("inStock") === "on",
      status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
      variants: [],
    });
  }
  return (
    <div className="max-w-3xl">
      <PageHeader title="New product" />
      <form action={create} className="grid gap-4">
        <select name="brandId" required className="rounded border p-2">
          <option value="">Select brand</option>
          {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
        </select>
        <input name="name" required placeholder="Name" className="rounded border p-2" />
        <input name="slug" required placeholder="Slug" className="rounded border p-2" />
        <textarea name="description" required placeholder="Description" className="rounded border p-2" />
        <input name="price" type="number" min="0.01" step="0.01" required placeholder="Price in naira" className="rounded border p-2" />
        <input name="salePrice" type="number" min="0.01" step="0.01" placeholder="Optional sale price" className="rounded border p-2" />
        <ImageUploader name="imageUrl" />
        <input name="sortOrder" type="number" min="0" defaultValue="0" className="rounded border p-2" />
        <label><input name="isBestSeller" type="checkbox" /> Best seller</label>
        <label><input name="inStock" type="checkbox" defaultChecked /> In stock</label>
        <select name="status" className="rounded border p-2"><option>DRAFT</option><option>PUBLISHED</option></select>
        <button className="rounded bg-purple-700 px-4 py-2 text-white" type="submit">Create product</button>
      </form>
    </div>
  );
}
