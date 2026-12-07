import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteEnquiry, setEnquiryStatus } from "@/actions/enquiries";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ActionNotice } from "@/components/admin/ActionNotice";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 15;

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const statusUpdated = params.statusUpdated === "1";

  const [enquiries, totalCount] = await Promise.all([
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.enquiry.count(),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Wholesale enquiries"
        subtitle={`${totalCount} total ${totalCount === 1 ? "enquiry" : "enquiries"} received.`}
      />

      <ActionNotice
        message={statusUpdated ? "Enquiry status updated." : undefined}
      />

      {enquiries.length === 0 ? (
        <div className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-8 text-center shadow-sm">
          <p className="font-body text-body-md text-ink-muted">No wholesale enquiries found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enquiry) => (
            <article
              className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-3"
              key={enquiry.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-title-lg text-ink-purple">
                    {enquiry.businessName}
                  </h2>
                  <p className="font-body text-body-sm text-ink-muted">
                    {enquiry.email} · {enquiry.cityState} · {enquiry.phone ?? "No phone"} ·{" "}
                    {enquiry.createdAt.toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <form
                    action={async () => {
                      "use server";
                      await setEnquiryStatus(
                        enquiry.id,
                        enquiry.status === "NEW" ? "REPLIED" : "NEW",
                      );
                      redirect(`/admin/enquiries?page=${page}&statusUpdated=1`);
                    }}
                  >
                    <button
                      className={`rounded-full px-3.5 py-1 font-label text-label-sm transition-colors ${
                        enquiry.status === "NEW"
                          ? "bg-bubblegum-pink text-on-bubblegum-pink hover:opacity-90"
                          : "bg-lavender-tint text-royal-purple hover:bg-lavender-box"
                      }`}
                      type="submit"
                      title="Toggle status"
                    >
                      {enquiry.status}
                    </button>
                  </form>

                  <ConfirmDialog
                    action={deleteEnquiry}
                    id={enquiry.id}
                    label="Delete"
                    message={`Delete wholesale enquiry from ${enquiry.businessName}?`}
                  />
                </div>
              </div>

              <p className="whitespace-pre-wrap font-body text-body-md text-ink-purple bg-lavender-mist/60 rounded-lg p-3.5">
                {enquiry.message}
              </p>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-body text-body-sm text-ink-muted">
          <p>
            Page {page} of {totalPages} ({totalCount} total)
          </p>
          <div className="flex items-center gap-2">
            {page > 1 && (
              <Link
                className="rounded-full border border-lavender-eyebrow/40 bg-light-surface-container-lowest px-4 py-1.5 font-label text-label-sm text-royal-purple hover:bg-lavender-tint transition-colors"
                href={`/admin/enquiries?page=${page - 1}`}
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                className="rounded-full border border-lavender-eyebrow/40 bg-light-surface-container-lowest px-4 py-1.5 font-label text-label-sm text-royal-purple hover:bg-lavender-tint transition-colors"
                href={`/admin/enquiries?page=${page + 1}`}
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
