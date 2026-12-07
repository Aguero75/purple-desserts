import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { updatePromoFromForm } from "@/actions/promos";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function EditPromoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const promo = await prisma.promo.findUnique({ where: { id } });
  if (!promo) notFound();

  const defaultValue = promo.type === "FIXED" ? (promo.value / 100).toString() : String(promo.value);
  const defaultExpires = promo.expiresAt ? promo.expiresAt.toISOString().slice(0, 10) : "";

  async function save(formData: FormData) {
    "use server";
    const result = await updatePromoFromForm(id, formData);
    if (result.ok) redirect("/admin/promos?updated=1");
    redirect(`/admin/promos/${id}?error=${encodeURIComponent(result.error)}`);
  }

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <div>
        <Link
          href="/admin/promos"
          className="inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-light-surface px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to promos</span>
        </Link>
      </div>

      <PageHeader title={`Edit promo: ${promo.code}`} />

      <form
        action={save}
        className="grid gap-gutter-md rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm md:grid-cols-2"
      >
        <div className="md:col-span-2">
          <ActionError message={error} />
        </div>
        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Promo code
          <input
            name="code"
            required
            maxLength={40}
            defaultValue={promo.code}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>
        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Type
          <select
            name="type"
            defaultValue={promo.type}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          >
            <option value="PERCENTAGE">Percentage</option>
            <option value="FIXED">Fixed naira amount</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Value (% or naira)
          <input
            name="value"
            type="number"
            min="1"
            step="0.01"
            required
            defaultValue={defaultValue}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>
        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Expiry date (optional)
          <input
            name="expiresAt"
            type="date"
            defaultValue={defaultExpires}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>
        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Usage limit (optional)
          <input
            name="usageLimit"
            type="number"
            min="1"
            defaultValue={promo.usageLimit ?? ""}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>
        <label className="flex items-center gap-2 font-label text-label-md text-ink-purple self-end pb-2.5">
          <input name="active" type="checkbox" defaultChecked={promo.active} />
          Active
        </label>
        <button
          type="submit"
          className="rounded-full bg-royal-purple px-6 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors md:col-span-2"
        >
          Save changes
        </button>
      </form>
    </div>
  );
}
