import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
export const dynamic = "force-dynamic";
export default async function OrdersPage() { await requireAdmin(); return <PageHeader title="Orders" />; }
