import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidateSettings } from "@/lib/revalidation";
import { settingsJson, socialsSchema } from "@/lib/settings";

export const settingsSchema = z.object({
  businessName: z.string().trim().min(1).max(160),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(1).max(80),
  address: z.string().trim().min(1).max(300),
  nafdacNumber: z.string().trim().max(80),
  socials: socialsSchema,
  announcementBar: z.string().trim().max(300),
  receiptFooter: z.string().trim().max(300),
  deliveryNote: z.string().trim().max(1000),
});

export async function updateSettings(input: unknown) {
  "use server";
  await requireAdmin();
  let record: Record<string, unknown>;
  if (input instanceof FormData) {
    record = {
      businessName: input.get("businessName"),
      contactEmail: input.get("contactEmail"),
      contactPhone: input.get("contactPhone"),
      address: input.get("address"),
      nafdacNumber: input.get("nafdacNumber"),
      socials: {
        instagram: input.get("socials.instagram") || undefined,
        tiktok: input.get("socials.tiktok") || undefined,
        x: input.get("socials.x") || undefined,
        facebook: input.get("socials.facebook") || undefined,
        whatsapp: input.get("socials.whatsapp") || undefined,
      },
      announcementBar: input.get("announcementBar"),
      receiptFooter: input.get("receiptFooter"),
      deliveryNote: input.get("deliveryNote"),
    };
  } else {
    record = input as Record<string, unknown>;
  }
  const parsed = settingsSchema.safeParse(record);
  if (!parsed.success) return { ok: false as const, errors: parsed.error.flatten().fieldErrors };
  await prisma.setting.upsert({
    where: { id: "global" },
    update: { ...parsed.data, socials: settingsJson(parsed.data.socials) },
    create: { id: "global", ...parsed.data, socials: settingsJson(parsed.data.socials) },
  });
  revalidateSettings();
  return { ok: true as const };
}
