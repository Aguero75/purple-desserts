import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createMerch } from "@/actions/merch";
import { PageHeader } from "@/components/admin/PageHeader";
import { MoneyInput } from "@/components/admin/MoneyInput";
import { ImageUploader } from "@/components/admin/ImageUploader";

export const dynamic = "force-dynamic";

export default async function NewMerchPage() {
  await requireAdmin();
  const brands = await prisma.brand.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="max-w-3xl">
      <PageHeader title="New merch" />
      <form action={createMerch as never} className="grid gap-4">
        <select name="brandId" required className="rounded border p-2">
          <option value="">Select brand</option>
          {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
        </select>
        <input name="name" required minLength={1} maxLength={120} placeholder="Name" className="rounded border p-2" />
        <textarea name="description" required maxLength={2000} placeholder="Description" className="rounded border p-2" />
        <MoneyInput name="price" required />
        <ImageUploader name="imageUrl" />
        <label><input name="inStock" type="checkbox" value="true" defaultChecked /> In stock</label>
        <select name="status" className="rounded border p-2"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select>
        <button className="rounded bg-purple-700 px-4 py-2 text-white" type="submit">Create merch</button>
      </form>
    </div>
  );
}
