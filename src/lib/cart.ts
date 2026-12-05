"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { prisma } from "./prisma";
import { calcDiscount } from "./pricing";
import { limiters, getClientIp } from "./ratelimit";
import { getMerchCartName, getMerchIdFromCartId } from "./cart-item";

const cartLineSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1).nullable(),
  quantity: z.number().int().min(1).max(99),
});
const cartLinesSchema = z.array(cartLineSchema).min(1).max(50);

export type CartDetailsLine = {
  productId: string;
  variantId: string | null;
  quantity: number;
  status: "ok" | "out_of_stock" | "removed";
  name: string | null;
  image: string | null;
  effectivePrice: number | null;
  inStock: boolean;
};

export async function getCartDetails(input: unknown): Promise<{ ok: true; lines: CartDetailsLine[] } | { ok: false; error: string }> {
  const parsed = cartLinesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid cart" };

  const lines: CartDetailsLine[] = [];
  for (const line of parsed.data) {
    const merchId = getMerchIdFromCartId(line.productId);
    if (merchId) {
      const merch = line.variantId
        ? null
        : await prisma.merch.findFirst({
            where: { id: merchId, status: "PUBLISHED", brand: { published: true } },
          });
      if (!merch) {
        lines.push({ ...line, status: "removed", name: null, image: null, effectivePrice: null, inStock: false });
        continue;
      }
      lines.push({
        ...line,
        status: merch.inStock ? "ok" : "out_of_stock",
        name: getMerchCartName(merch.name),
        image: merch.imageUrl,
        effectivePrice: merch.price,
        inStock: merch.inStock,
      });
      continue;
    }

    const product = await prisma.product.findFirst({
      where: { id: line.productId, status: "PUBLISHED", brand: { published: true } },
      include: { variants: true },
    });
    if (!product) {
      lines.push({ ...line, status: "removed", name: null, image: null, effectivePrice: null, inStock: false });
      continue;
    }
    const variant = line.variantId
      ? product.variants.find((item) => item.id === line.variantId)
      : null;
    if (line.variantId && !variant) {
      lines.push({ ...line, status: "removed", name: null, image: null, effectivePrice: null, inStock: false });
      continue;
    }
    const effectivePrice = variant
      ? variant.salePrice ?? variant.price
      : product.salePrice ?? product.price;
    const inStock = variant ? variant.inStock : product.inStock && (product.variants.length === 0 || product.variants.some((item) => item.inStock));
    lines.push({
      ...line,
      status: inStock ? "ok" : "out_of_stock",
      name: variant ? `${product.name} — ${variant.label}` : product.name,
      image: product.images[0] ?? null,
      effectivePrice,
      inStock,
    });
  }
  return { ok: true, lines };
}

export async function previewPromo(code: string, input: unknown) {
  const result = await getCartDetails(input);
  if (!result.ok) return result;
  const requestHeaders = await headers();
  const limited = await limiters.promo.limit(getClientIp(requestHeaders));
  if (!limited.success) return { ok: false as const, error: "Too many promo attempts" };
  const subtotal = result.lines.reduce((total, line) =>
    total + (line.status === "ok" && line.effectivePrice != null ? line.effectivePrice * line.quantity : 0), 0);
  const promo = await prisma.promo.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!promo || !promo.active) return { ok: false as const, error: "Invalid promo code" };
  if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) return { ok: false as const, error: "Promo code expired" };
  if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit) return { ok: false as const, error: "Promo code has reached its limit" };
  return { ok: true as const, discount: calcDiscount(promo.type, promo.value, subtotal), subtotal };
}
