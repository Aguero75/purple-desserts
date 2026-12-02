import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { checkTheme } from "@/lib/contrast";
import { prisma } from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/revalidation";
import { ensureUniqueSlug } from "@/lib/slug";

const brandSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(160),
  tagline: z.string().trim().max(300),
  story: z.string().trim().max(10000),
  logoUrl: z.string().trim().min(1),
  cardImageUrl: z.string().trim().optional().nullable(),
  heroUrl: z.string().trim().min(1),
  bgColor: z.string().regex(/^#[0-9a-fA]{6}$/i),
  accentColor: z.string().regex(/^#[0-9a-fA]{6}$/i),
  sortOrder: z.number().int().min(0).max(2147483647),
  published: z.boolean(),
});

function record(input: unknown): Record<string, unknown> {
  if (!(input instanceof FormData)) return input as Record<string, unknown>;
  const result = Object.fromEntries(input.entries()) as Record<string, unknown>;
  result.sortOrder = Number(result.sortOrder);
  result.published = result.published === "true" || result.published === "on";
  if (!result.cardImageUrl) result.cardImageUrl = null;
  return result;
}

export async function createBrand(input: unknown) {
  "use server";
  await requireAdmin();
  const parsed = brandSchema.safeParse(record(input));
  if (!parsed.success) return { ok: false as const, errors: parsed.error.flatten().fieldErrors };
  const theme = checkTheme(parsed.data.bgColor, parsed.data.accentColor);
  if (!theme.ok) return { ok: false as const, errors: { bgColor: theme.errors } };
  const slug = await ensureUniqueSlug("Brand", parsed.data.slug);
  await prisma.brand.create({ data: { ...parsed.data, slug, textColor: theme.textColor } });
  revalidateCatalog();
  return { ok: true as const };
}

export async function updateBrand(id: string, input: unknown) {
  "use server";
  await requireAdmin();
  const parsed = brandSchema.safeParse(record(input));
  if (!parsed.success) return { ok: false as const, errors: parsed.error.flatten().fieldErrors };
  const existing = await prisma.brand.findUnique({ where: { id } });
  if (!existing) return { ok: false as const, errors: { id: ["Unknown brand"] } };
  if (existing.published && existing.slug !== parsed.data.slug) {
    return { ok: false as const, errors: { slug: ["The slug of a published brand cannot be changed"] } };
  }
  const theme = checkTheme(parsed.data.bgColor, parsed.data.accentColor);
  if (!theme.ok) return { ok: false as const, errors: { bgColor: theme.errors } };
  const slug = await ensureUniqueSlug("Brand", parsed.data.slug, id);
  await prisma.brand.update({ where: { id }, data: { ...parsed.data, slug, textColor: theme.textColor } });
  revalidateCatalog();
  return { ok: true as const };
}

export async function deleteBrand(id: string) {
  "use server";
  await requireAdmin();
  const brand = await prisma.brand.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!brand) return { ok: false as const, error: "Unknown brand" };
  if (brand._count.products > 0) {
    return { ok: false as const, error: "This brand has products and cannot be deleted" };
  }
  await prisma.brand.delete({ where: { id } });
  revalidateCatalog();
  return { ok: true as const };
}
