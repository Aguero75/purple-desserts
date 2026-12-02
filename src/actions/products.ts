import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidateProducts } from "@/lib/revalidation";
import { ensureUniqueSlug } from "@/lib/slug";

const variantSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1).max(120),
  price: z.number().int().min(1).max(2147483647),
  salePrice: z.number().int().min(1).max(2147483647).nullable().optional(),
  inStock: z.boolean(),
  sortOrder: z.number().int().min(0),
});

export const productSchema = z.object({
  brandId: z.string().min(1),
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1),
  price: z.number().int().min(1).max(2147483647),
  salePrice: z.number().int().min(1).max(2147483647).nullable().optional(),
  images: z.array(z.string().min(1)).max(20),
  isBestSeller: z.boolean(),
  sortOrder: z.number().int().min(0),
  inStock: z.boolean(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  variants: z.array(variantSchema),
});

export async function saveProduct(input: z.infer<typeof productSchema>, id?: string) {
  "use server";
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, errors: parsed.error.flatten().fieldErrors };
  if (parsed.data.salePrice != null && parsed.data.salePrice >= parsed.data.price) {
    return { ok: false as const, errors: { salePrice: ["Sale price must be lower than price"] } };
  }
  for (const variant of parsed.data.variants) {
    if (variant.salePrice != null && variant.salePrice >= variant.price) {
      return { ok: false as const, errors: { variants: ["Variant sale price must be lower than variant price"] } };
    }
  }

  const existing = id ? await prisma.product.findUnique({ where: { id } }) : null;
  if (existing?.status === "PUBLISHED" && existing.slug !== parsed.data.slug) {
    return { ok: false as const, errors: { slug: ["The slug of a published product cannot be changed"] } };
  }
  const slug = await ensureUniqueSlug("Product", parsed.data.slug, id);

  await prisma.$transaction(async (tx) => {
    const product = id
      ? await tx.product.update({
          where: { id },
          data: {
            brandId: parsed.data.brandId,
            name: parsed.data.name,
            slug,
            description: parsed.data.description,
            price: parsed.data.price,
            salePrice: parsed.data.salePrice,
            images: parsed.data.images,
            isBestSeller: parsed.data.isBestSeller,
            sortOrder: parsed.data.sortOrder,
            inStock: parsed.data.inStock,
            status: parsed.data.status,
          },
        })
      : await tx.product.create({
          data: {
            brandId: parsed.data.brandId,
            name: parsed.data.name,
            slug,
            description: parsed.data.description,
            price: parsed.data.price,
            salePrice: parsed.data.salePrice,
            images: parsed.data.images,
            isBestSeller: parsed.data.isBestSeller,
            sortOrder: parsed.data.sortOrder,
            inStock: parsed.data.inStock,
            status: parsed.data.status,
          },
        });

    const keptVariantIds = parsed.data.variants.flatMap((variant) => (variant.id ? [variant.id] : []));
    await tx.variant.deleteMany({ where: { productId: product.id, id: { notIn: keptVariantIds } } });
    for (const variant of parsed.data.variants) {
      const data = {
        label: variant.label,
        price: variant.price,
        salePrice: variant.salePrice,
        inStock: variant.inStock,
        sortOrder: variant.sortOrder,
      };
      if (variant.id) {
        await tx.variant.update({ where: { id: variant.id }, data });
      } else {
        await tx.variant.create({ data: { ...data, productId: product.id } });
      }
    }
  });
  revalidateProducts();
  return { ok: true as const };
}

export async function setProductStock(id: string, inStock: boolean) {
  "use server";
  await requireAdmin();
  await prisma.product.update({ where: { id }, data: { inStock } });
  revalidateProducts();
  return { ok: true as const };
}

export async function deleteProduct(id: string) {
  "use server";
  await requireAdmin();
  const orderItem = await prisma.orderItem.findFirst({ where: { productId: id }, select: { id: true } });
  if (orderItem) return { ok: false as const, error: "Unpublish instead" };
  await prisma.product.delete({ where: { id } });
  revalidateProducts();
  return { ok: true as const };
}
