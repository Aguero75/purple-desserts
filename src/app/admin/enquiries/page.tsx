import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { setEnquiryStatus } from "@/actions/enquiries";
import { PageHeader } from "@/components/admin/PageHeader";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage() {
  await requireAdmin();
  const enquiries = await prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 25 });
  return (
    <div>
      <PageHeader title="Wholesale enquiries" />
      <div className="space-y-3">{enquiries.map((enquiry) => (
        <article className="rounded border p-4" key={enquiry.id}>
          <h2 className="font-bold">{enquiry.businessName}</h2>
          <p>{enquiry.email} · {enquiry.cityState} · {enquiry.phone ?? "No phone"}</p>
          <p className="mt-2 whitespace-pre-wrap">{enquiry.message}</p>
          <form action={async () => { "use server"; await setEnquiryStatus(enquiry.id, enquiry.status === "NEW" ? "REPLIED" : "NEW"); }} className="mt-3">
            <button className="underline" type="submit">{enquiry.status}</button>
          </form>
        </article>
      ))}</div>
    </div>
  );
}
