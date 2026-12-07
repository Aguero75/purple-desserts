import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { createPromoFromForm, deletePromo, setPromoActive } from "@/actions/promos";
import { redirect } from "next/navigation";
import { ActionError } from "@/components/admin/ActionError";
import { ActionNotice } from "@/components/admin/ActionNotice";

export const dynamic = "force-dynamic";

export default async function PromosPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string; toggled?: string; error?: string }>;
}) {
  await requireAdmin();
  const [{ created, updated, toggled, error }, promos] = await Promise.all([
    searchParams,
    prisma.promo.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
  ]);

  async function create(formData: FormData) {
    "use server";
    const result = await createPromoFromForm(formData);
    if (!result.ok) redirect(`/admin/promos?error=${encodeURIComponent(result.error)}`);
    redirect("/admin/promos?created=1");
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader title="Promos" subtitle="Create, edit, delete, and toggle promotional discount codes." />

      <ActionError message={error} />
      <ActionNotice
        message={
          created === "1"
            ? "Promo created successfully."
            : updated === "1"
              ? "Promo updated successfully."
              : toggled === "1"
                ? "Promo status updated."
                : undefined
        }
      />

      <form
        action={create}
        className="grid max-w-3xl gap-gutter-md rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm md:grid-cols-2"
      >
        <input
          name="code"
          required
          maxLength={40}
          placeholder="Promo code (e.g. LAGOS10)"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <select
          name="type"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
        >
          <option value="PERCENTAGE">Percentage</option>
          <option value="FIXED">Fixed naira amount</option>
        </select>
        <input
          name="value"
          type="number"
          min="1"
          step="0.01"
          required
          placeholder="Value (% or naira)"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <input
          name="expiresAt"
          type="date"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          aria-label="Expiry date (optional)"
        />
        <input
          name="usageLimit"
          type="number"
          min="1"
          placeholder="Usage limit (optional)"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <label className="flex items-center gap-2 font-label text-label-md text-ink-purple">
          <input name="active" type="checkbox" defaultChecked className="rounded text-royal-purple" />
          Active
        </label>
        <button className="rounded-full bg-royal-purple px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors md:col-span-2">
          Create promo
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-lavender-eyebrow/30 bg-lavender-mist/60 font-label text-label-sm uppercase text-ink-muted">
              <th className="p-3.5">Code</th>
              <th className="p-3.5">Type</th>
              <th className="p-3.5">Value</th>
              <th className="p-3.5">Usage</th>
              <th className="p-3.5">Expires</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lavender-tint font-body text-body-md">
            {promos.map((promo) => (
              <tr key={promo.id} className="transition-colors hover:bg-lavender-mist/40">
                <td className="p-3.5 font-mono text-ink-purple">{promo.code}</td>
                <td className="p-3.5 text-ink-muted">{promo.type}</td>
                <td className="p-3.5 tabular-nums text-ink-purple">
                  {promo.type === "FIXED" ? `₦${(promo.value / 100).toLocaleString("en-NG")}` : `${promo.value}%`}
                </td>
                <td className="p-3.5 tabular-nums text-ink-muted">
                  {promo.usedCount}
                  {promo.usageLimit != null ? ` / ${promo.usageLimit}` : ""}
                </td>
                <td className="p-3.5 text-ink-muted">
                  {promo.expiresAt?.toLocaleDateString() ?? "—"}
                </td>
                <td className="p-3.5">
                  <form
                    action={async () => {
                      "use server";
                      await setPromoActive(promo.id, !promo.active);
                      redirect("/admin/promos?toggled=1");
                    }}
                  >
                    <button
                      className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                        promo.active
                          ? "bg-lavender-tint text-royal-purple hover:bg-lavender-box"
                          : "bg-neutral-tint text-ink-muted hover:bg-lavender-mist"
                      }`}
                    >
                      {promo.active ? "Active" : "Inactive"}
                    </button>
                  </form>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/promos/${promo.id}`}
                      className="rounded-full border border-royal-purple/30 bg-lavender-mist px-3.5 py-1 font-label text-label-sm text-royal-purple hover:bg-lavender-tint transition-colors"
                    >
                      Edit
                    </Link>
                    <ConfirmDialog
                      action={deletePromo}
                      id={promo.id}
                      label="Delete"
                      message={`Delete promo ${promo.code} permanently?`}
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
