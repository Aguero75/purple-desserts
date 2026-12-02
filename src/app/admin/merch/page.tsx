import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteMerch } from "@/actions/merch";

export const dynamic = "force-dynamic";

export default async function MerchPage() {
  await requireAdmin();
  const items = await prisma.merch.findMany({
    include: { brand: true },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: 25,
  });
  return (
    <div>
      <PageHeader title="Merchandise" action={<Link className="rounded bg-purple-700 px-4 py-2 text-white" href="/admin/merch/new">New merch</Link>} />
      <div className="overflow-x-auto rounded border">
        <table className="w-full text-left">
          <thead><tr className="border-b"><th className="p-3">Name</th><th>Brand</th><th>Price</th><th>Status</th><th>Stock</th><th /></tr></thead>
          <tbody>{items.map((item) => (
            <tr className="border-b" key={item.id}>
              <td className="p-3">{item.name}</td><td>{item.brand.name}</td><td>{formatNaira(item.price)}</td>
              <td>{item.status}</td><td>{item.inStock ? "In stock" : "Out of stock"}</td>
              <td><ConfirmDialog action={deleteMerch} id={item.id} label="Delete" message="Remove this merch item permanently?" /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
