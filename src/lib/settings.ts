import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { unstable_cache } from "next/cache";

export const socialsSchema = z.object({
  instagram: z.string().optional(),
  tiktok: z.string().optional(),
  x: z.string().optional(),
  facebook: z.string().optional(),
  whatsapp: z.string().optional(),
});

export type Socials = z.infer<typeof socialsSchema>;

export const getSettings = unstable_cache(
  async () => {
    const setting = await prisma.setting.findUnique({ where: { id: "global" } });
    if (!setting) return null;
    const socials = socialsSchema.safeParse(setting.socials);
    return { ...setting, socials: socials.success ? socials.data : {} };
  },
  ["public-settings"],
  { tags: ["settings"] },
);

export function settingsJson(socials: Socials): Prisma.InputJsonValue {
  return socials as Prisma.InputJsonValue;
}

export function buildWhatsAppLink(whatsapp: string | null | undefined, message: string): string | null {
  if (!whatsapp) return null;
  const digits = whatsapp.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
