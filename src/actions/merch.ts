import { z } from "zod";
import { PublishStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidateMerch } from "@/lib/revalidation";
import { toKobo } from "@/lib/money";

const mediaPrefix = () =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;

export const merchSchema = z.object({
  brandId: z.string().trim().min(1, "Brand is required"),
  name: z.string().trim().min(1, "Name is required").max(120),
  description: z.string().trim().min(1, "Description is required").max(2000),
  price: z.number().int().min(1).max(2147483647),
  imageUrl: z.string().trim().min(1).refine(
    (value) => value.startsWith(mediaPrefix()),
    "Image must be uploaded to the media storage",
  ),
  inStock: z.boolean(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; errors: Record<string, string[]> };

function formRecord(input: unknown): Record<string, unknown> {
  if (!(input instanceof FormData)) return input as Record<string, unknown>;
  return Object.fromEntries(input.entries());
}

function parseNairaPrice(record: Record<string, unknown>) {
  if (typeof record.price !== "string") return;
  try {
    record.price = toKobo(record.price);
  } catch {
    record.price = Number.NaN;
  }
}

export async function createMerch(input: unknown): Promise<ActionResult> {
  "use server";
  await requireAdmin();
  const record = formRecord(input);
  parseNairaPrice(record);
  if (typeof record.inStock === "string") record.inStock = record.inStock === "true";
  const parsed = merchSchema.safeParse(record);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  const brand = await prisma.brand.findUnique({ where: { id: parsed.data.brandId }, select: { id: true } });
  if (!brand) return { ok: false, errors: { brandId: ["Unknown brand"] } };

  await prisma.merch.create({
    data: { ...parsed.data, status: parsed.data.status as PublishStatus },
  });
  revalidateMerch();
  return { ok: true, data: undefined };
}

export async function updateMerch(id: string, input: unknown): Promise<ActionResult> {
  "use server";
  await requireAdmin();
  const record = formRecord(input);
  parseNairaPrice(record);
  if (typeof record.inStock === "string") record.inStock = record.inStock === "true";
  const parsed = merchSchema.safeParse(record);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  const brand = await prisma.brand.findUnique({ where: { id: parsed.data.brandId }, select: { id: true } });
  if (!brand) return { ok: false, errors: { brandId: ["Unknown brand"] } };

  await prisma.merch.update({
    where: { id },
    data: { ...parsed.data, status: parsed.data.status as PublishStatus },
  });
  revalidateMerch();
  return { ok: true, data: undefined };
}

export async function deleteMerch(id: string): Promise<ActionResult> {
  "use server";
  await requireAdmin();
  await prisma.merch.delete({ where: { id } });
  revalidateMerch();
  return { ok: true, data: undefined };
}
