import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateSettings } from "@/actions/settings";
import { PageHeader } from "@/components/admin/PageHeader";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { error, saved } = await searchParams;
  const setting = await prisma.setting.findUnique({ where: { id: "global" } });
  const socials = (setting?.socials as Record<string, string> | null) ?? {};

  async function save(formData: FormData) {
    "use server";
    const result = await updateSettings(formData);
    if (!result.ok) {
      const message = Object.values(result.errors).flat()[0] ?? "Please check the settings.";
      redirect(`/admin/settings?error=${encodeURIComponent(message)}`);
    }
    redirect("/admin/settings?saved=1");
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Settings"
        subtitle="Configure business contact details, social links, announcement bar, and receipt notes."
      />

      <form
        action={save}
        className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm grid max-w-3xl gap-gutter-md"
      >
        <ActionError message={error} />
        {saved === "1" && (
          <p role="status" className="rounded-lg bg-lavender-tint px-3.5 py-2.5 font-body text-body-sm text-royal-purple">
            Settings saved.
          </p>
        )}
        <div className="grid gap-gutter-md sm:grid-cols-2">
          <input
            name="businessName"
            defaultValue={setting?.businessName}
            required
            placeholder="Business name"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="contactEmail"
            type="email"
            defaultValue={setting?.contactEmail}
            required
            placeholder="Contact email"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="contactPhone"
            defaultValue={setting?.contactPhone}
            required
            placeholder="Phone"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="nafdacNumber"
            defaultValue={setting?.nafdacNumber}
            placeholder="NAFDAC number"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </div>
        <input
          name="address"
          defaultValue={setting?.address}
          required
          placeholder="Address"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />

        <div className="grid gap-gutter-md sm:grid-cols-2">
          <input
            name="socials.instagram"
            defaultValue={socials.instagram}
            placeholder="Instagram URL"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="socials.tiktok"
            defaultValue={socials.tiktok}
            placeholder="TikTok URL"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="socials.x"
            defaultValue={socials.x}
            placeholder="X URL"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="socials.facebook"
            defaultValue={socials.facebook}
            placeholder="Facebook URL"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="socials.whatsapp"
            defaultValue={socials.whatsapp}
            placeholder="WhatsApp number"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20 sm:col-span-2"
          />
        </div>

        <input
          name="announcementBar"
          defaultValue={setting?.announcementBar}
          placeholder="Announcement bar text"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <textarea
          name="receiptFooter"
          defaultValue={setting?.receiptFooter}
          rows={2}
          placeholder="Receipt footer"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <textarea
          name="deliveryNote"
          defaultValue={setting?.deliveryNote}
          rows={2}
          placeholder="Delivery note"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <div>
          <button
            className="rounded-full bg-royal-purple px-6 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors"
            type="submit"
          >
            Save settings
          </button>
        </div>
      </form>
    </div>
  );
}
