import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateSettings } from "@/actions/settings";
import { PageHeader } from "@/components/admin/PageHeader";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireAdmin();
  const setting = await prisma.setting.findUnique({ where: { id: "global" } });
  const socials = (setting?.socials as Record<string, string> | null) ?? {};

  return (
    <div>
      <PageHeader title="Settings" />
      <form action={updateSettings as never} className="grid max-w-3xl gap-4">
        <input name="businessName" defaultValue={setting?.businessName} required placeholder="Business name" className="rounded border p-2" />
        <input name="contactEmail" type="email" defaultValue={setting?.contactEmail} required placeholder="Contact email" className="rounded border p-2" />
        <input name="contactPhone" defaultValue={setting?.contactPhone} required placeholder="Phone" className="rounded border p-2" />
        <input name="address" defaultValue={setting?.address} required placeholder="Address" className="rounded border p-2" />
        <input name="nafdacNumber" defaultValue={setting?.nafdacNumber} placeholder="NAFDAC number" className="rounded border p-2" />
        <input name="socials.instagram" defaultValue={socials.instagram} placeholder="Instagram" className="rounded border p-2" />
        <input name="socials.tiktok" defaultValue={socials.tiktok} placeholder="TikTok" className="rounded border p-2" />
        <input name="socials.x" defaultValue={socials.x} placeholder="X" className="rounded border p-2" />
        <input name="socials.facebook" defaultValue={socials.facebook} placeholder="Facebook" className="rounded border p-2" />
        <input name="socials.whatsapp" defaultValue={socials.whatsapp} placeholder="WhatsApp" className="rounded border p-2" />
        <input name="announcementBar" defaultValue={setting?.announcementBar} placeholder="Announcement bar" className="rounded border p-2" />
        <textarea name="receiptFooter" defaultValue={setting?.receiptFooter} placeholder="Receipt footer" className="rounded border p-2" />
        <textarea name="deliveryNote" defaultValue={setting?.deliveryNote} placeholder="Delivery note" className="rounded border p-2" />
        <button className="rounded bg-purple-700 px-4 py-2 text-white" type="submit">Save settings</button>
      </form>
    </div>
  );
}
