import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateBrand } from "@/actions/brands";
import { PageHeader } from "@/components/admin/PageHeader";
import { ContrastColorPicker } from "@/components/admin/ContrastColorPicker";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function EditBrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) notFound();
  async function update(formData: FormData) {
    "use server";
    const result = await updateBrand(id, formData);
    if (!result.ok) {
      const message = Object.values(result.errors).flat()[0] ?? "Please check the brand details.";
      redirect(`/admin/brands/${id}?error=${encodeURIComponent(message)}`);
    }
    redirect("/admin/brands?updated=1");
  }
  return (
    <div className="max-w-3xl">
      <PageHeader title={`Edit ${brand.name}`} />
      <form action={update} className="grid gap-4">
        <ActionError message={error} />
        <input name="name" required defaultValue={brand.name} className="rounded border p-2" />
        <input name="slug" required defaultValue={brand.slug} readOnly={brand.published} className="rounded border p-2" />
        <input name="tagline" defaultValue={brand.tagline} className="rounded border p-2" />
        <textarea name="story" defaultValue={brand.story} className="rounded border p-2" />
        <ImageUploader name="logoUrl" defaultValue={brand.logoUrl} />
        <ImageUploader name="cardImageUrl" defaultValue={brand.cardImageUrl ?? undefined} />
        <ImageUploader name="heroUrl" defaultValue={brand.heroUrl} />
        <ContrastColorPicker bgDefault={brand.bgColor} accentDefault={brand.accentColor} />
        <input name="sortOrder" type="number" defaultValue={brand.sortOrder} className="rounded border p-2" />
        <label><input name="published" type="checkbox" defaultChecked={brand.published} /> Published</label>
        <button className="rounded bg-purple-700 px-4 py-2 text-white" type="submit">Save brand</button>
      </form>
    </div>
  );
}
