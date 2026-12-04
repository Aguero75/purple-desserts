"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toKobo } from "@/lib/money";
import { revalidatePath } from "next/cache";

const promoSchema = z.object({
  code: z.string().trim().min(1).max(40),
  type: z.enum(["PERCENTAGE", "FIXED"]),
  value: z.number().int().min(1).max(2147483647),
  expiresAt: z.string().optional(),
  usageLimit: z.number().int().min(1).nullable(),
  active: z.boolean(),
});

export async function createPromo(input: unknown) {
  await requireAdmin();
  const parsed = promoSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Please check the promo details." };
  if (parsed.data.type === "PERCENTAGE" && parsed.data.value > 100) {
    return { ok: false as const, error: "Percentage promos must be between 1 and 100." };
  }
  const expiresAt = parsed.data.expiresAt ? new Date(`${parsed.data.expiresAt}T23:59:59+01:00`) : null;
  if (expiresAt && Number.isNaN(expiresAt.getTime())) return { ok: false as const, error: "Invalid expiry date." };
  try {
    await prisma.promo.create({
      data: { ...parsed.data, code: parsed.data.code.toUpperCase(), expiresAt },
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Unique constraint")) return { ok: false as const, error: "That promo code already exists." };
    throw error;
  }
  revalidatePath("/admin/promos");
  return { ok: true as const };
}

export async function createPromoFromForm(formData: FormData) {
  await requireAdmin();
  const type = String(formData.get("type"));
  const rawValue = String(formData.get("value") ?? "");
  let value: number;
  try { value = type === "FIXED" ? toKobo(rawValue) : Number(rawValue); }
  catch { return { ok: false as const, error: "Enter a valid promo value." }; }
  const usage = String(formData.get("usageLimit") ?? "");
  return createPromo({
    code: String(formData.get("code") ?? ""),
    type,
    value,
    expiresAt: String(formData.get("expiresAt") ?? ""),
    usageLimit: usage ? Number(usage) : null,
    active: formData.get("active") === "on",
  });
}

export async function updatePromoFromForm(id: string, formData: FormData) {
  await requireAdmin();
  const type = String(formData.get("type"));
  const rawValue = String(formData.get("value") ?? "");
  let value: number;
  try { value = type === "FIXED" ? toKobo(rawValue) : Number(rawValue); }
  catch { return { ok: false as const, error: "Enter a valid promo value." }; }
  const usage = String(formData.get("usageLimit") ?? "");
  const parsed = promoSchema.safeParse({
    code: String(formData.get("code") ?? ""),
    type,
    value,
    expiresAt: String(formData.get("expiresAt") ?? ""),
    usageLimit: usage ? Number(usage) : null,
    active: formData.get("active") === "on",
  });
  if (!parsed.success) return { ok: false as const, error: "Please check the promo details." };
  if (parsed.data.type === "PERCENTAGE" && parsed.data.value > 100) {
    return { ok: false as const, error: "Percentage promos must be between 1 and 100." };
  }
  const expiresAt = parsed.data.expiresAt ? new Date(`${parsed.data.expiresAt}T23:59:59+01:00`) : null;
  if (expiresAt && Number.isNaN(expiresAt.getTime())) return { ok: false as const, error: "Invalid expiry date." };

  try {
    await prisma.promo.update({
      where: { id },
      data: { ...parsed.data, code: parsed.data.code.toUpperCase(), expiresAt },
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return { ok: false as const, error: "That promo code already exists." };
    }
    throw error;
  }
  revalidatePath("/admin/promos");
  return { ok: true as const };
}

export async function setPromoActive(id: string, active: boolean) {
  await requireAdmin();
  await prisma.promo.update({ where: { id }, data: { active } });
  revalidatePath("/admin/promos");
  return { ok: true as const };
}

export async function deletePromo(id: string) {
  await requireAdmin();
  await prisma.promo.delete({ where: { id } });
  revalidatePath("/admin/promos");
  return { ok: true as const };
}
