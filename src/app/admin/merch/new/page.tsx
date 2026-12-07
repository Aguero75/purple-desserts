import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createMerch } from "@/actions/merch";
import { PageHeader } from "@/components/admin/PageHeader";
import { MoneyInput } from "@/components/admin/MoneyInput";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function NewMerchPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ error }, brands] = await Promise.all([
    searchParams,
    prisma.brand.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  async function create(formData: FormData) {
    "use server";
    const result = await createMerch(formData);
    if (!result.ok) {
      const message = Object.values(result.errors).flat()[0] ?? "Please check the merch details.";
      redirect(`/admin/merch/new?error=${encodeURIComponent(message)}`);
    }
    redirect("/admin/merch?created=1");
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="New merch" />
      <form action={create} className="grid gap-4">
        <ActionError message={error} />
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
