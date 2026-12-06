import { redirect } from "next/navigation";
import { createBrand } from "@/actions/brands";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { ContrastColorPicker } from "@/components/admin/ContrastColorPicker";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function NewBrandPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { error } = await searchParams;

  async function create(formData: FormData) {
    "use server";
    const result = await createBrand(formData);
    if (!result.ok) {
      const message =
        Object.values(result.errors).flat()[0] ??
        "Please check the brand details.";
      redirect(`/admin/brands/new?error=${encodeURIComponent(message)}`);
    }
    redirect("/admin/brands?created=1");
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="New brand" />
      <form action={create} className="grid gap-4">
        <ActionError message={error} />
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
