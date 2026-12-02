import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function setEnquiryStatus(id: string, status: "NEW" | "REPLIED") {
  "use server";
  await requireAdmin();
  await prisma.enquiry.update({ where: { id }, data: { status } });
  return { ok: true as const };
}
