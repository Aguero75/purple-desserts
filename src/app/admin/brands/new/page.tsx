import { createBrand } from "@/actions/brands";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { ContrastColorPicker } from "@/components/admin/ContrastColorPicker";
import { ImageUploader } from "@/components/admin/ImageUploader";

export const dynamic = "force-dynamic";

export default async function NewBrandPage() {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <PageHeader title="New brand" />
      <form action={createBrand as never} className="grid gap-4">
        <input name="name" required placeholder="Name" className="rounded border p-2" />
        <input name="slug" required placeholder="Slug" className="rounded border p-2" />
        <input name="tagline" placeholder="Tagline" className="rounded border p-2" />
        <textarea name="story" placeholder="Story" className="rounded border p-2" />
        <ImageUploader name="logoUrl" />
        <ImageUploader name="cardImageUrl" />
        <ImageUploader name="heroUrl" />
        <ContrastColorPicker />
        <input name="sortOrder" type="number" defaultValue="0" min="0" className="rounded border p-2" />
        <label><input name="published" type="checkbox" /> Published</label>
        <button className="rounded bg-purple-700 px-4 py-2 text-white" type="submit">Create brand</button>
      </form>
    </div>
  );
}
