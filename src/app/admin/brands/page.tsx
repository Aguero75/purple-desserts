import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteBrand } from "@/actions/brands";

export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  await requireAdmin();
  const brands = await prisma.brand.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], take: 25 });
  return (
    <div>
      <PageHeader title="Brands" action={<Link className="rounded bg-purple-700 px-4 py-2 text-white" href="/admin/brands/new">New brand</Link>} />
      <div className="overflow-x-auto rounded border">
        <table className="w-full text-left">
          <thead><tr className="border-b"><th className="p-3">Name</th><th>Status</th><th>Order</th><th /></tr></thead>
          <tbody>{brands.map((brand) => (
            <tr className="border-b" key={brand.id}>
              <td className="p-3"><Link className="underline" href={`/admin/brands/${brand.id}`}>{brand.name}</Link></td>
              <td>{brand.published ? "Published" : "Draft"}</td>
              <td>{brand.sortOrder}</td>
              <td><ConfirmDialog action={deleteBrand} id={brand.id} label="Delete" message="Delete this brand permanently? Its merchandise will also be removed." /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
