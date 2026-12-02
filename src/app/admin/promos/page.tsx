import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { createPromoFromForm, setPromoActive } from "@/actions/promos";

export const dynamic = "force-dynamic";

export default async function PromosPage() {
  await requireAdmin();
  const promos = await prisma.promo.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  async function create(formData: FormData) {
    "use server";
    await createPromoFromForm(formData);
  }
  return (
    <div>
      <PageHeader title="Promos" />
      <form action={create} className="mb-10 grid max-w-3xl gap-3 rounded border p-5 md:grid-cols-2">
        <input name="code" required maxLength={40} placeholder="Promo code" className="rounded border p-2" />
        <select name="type" className="rounded border p-2"><option value="PERCENTAGE">Percentage</option><option value="FIXED">Fixed naira amount</option></select>
        <input name="value" type="number" min="1" step="0.01" required placeholder="Value (% or naira)" className="rounded border p-2" />
        <input name="expiresAt" type="date" className="rounded border p-2" aria-label="Expiry date (optional)" />
        <input name="usageLimit" type="number" min="1" placeholder="Usage limit (optional)" className="rounded border p-2" />
        <label className="flex items-center gap-2"><input name="active" type="checkbox" defaultChecked /> Active</label>
        <button className="rounded bg-purple-700 px-4 py-2 text-white md:col-span-2">Create promo</button>
      </form>
      <div className="overflow-x-auto rounded border">
        <table className="w-full text-left">
          <thead><tr className="border-b"><th className="p-3">Code</th><th>Type</th><th>Value</th><th>Usage</th><th>Expires</th><th>Status</th></tr></thead>
          <tbody>{promos.map((promo) => (
            <tr key={promo.id} className="border-b">
              <td className="p-3 font-mono">{promo.code}</td><td>{promo.type}</td><td>{promo.value}</td>
              <td>{promo.usedCount}{promo.usageLimit != null ? ` / ${promo.usageLimit}` : ""}</td>
              <td>{promo.expiresAt?.toLocaleDateString() ?? "—"}</td>
              <td>
                <form action={async () => { "use server"; await setPromoActive(promo.id, !promo.active); }}>
                  <button className="underline">{promo.active ? "Active — deactivate" : "Inactive — activate"}</button>
                </form>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
