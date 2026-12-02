import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
export const dynamic = "force-dynamic";
export default async function WalkInPage() { await requireAdmin(); return <PageHeader title="Walk-in sales" />; }
