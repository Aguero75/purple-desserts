import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { setProductStock, deleteProduct } from "@/actions/products";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await requireAdmin();
  const products = await prisma.product.findMany({
    include: { brand: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    take: 25,
  });
  return (
    <div>
      <PageHeader title="Products" action={<Link className="rounded bg-purple-700 px-4 py-2 text-white" href="/admin/products/new">New product</Link>} />
      <div className="overflow-x-auto rounded border">
        <table className="w-full text-left">
          <thead><tr className="border-b"><th className="p-3">Name</th><th>Brand</th><th>Status</th><th>Stock</th><th /></tr></thead>
          <tbody>{products.map((product) => (
            <tr className="border-b" key={product.id}>
              <td className="p-3">{product.name}</td>
              <td>{product.brand.name}</td>
              <td>{product.status}</td>
              <td>
                <form action={async () => { "use server"; await setProductStock(product.id, !product.inStock); }}>
                  <button className="underline" type="submit">{product.inStock ? "In stock" : "Out of stock"}</button>
                </form>
              </td>
              <td><ConfirmDialog action={deleteProduct} id={product.id} label="Delete" message="Delete this product permanently?" /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
