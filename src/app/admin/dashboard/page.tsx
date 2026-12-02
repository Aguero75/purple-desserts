import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireAdmin();
  return (
    <main>
      <h1>Admin dashboard</h1>
    </main>
  );
}
