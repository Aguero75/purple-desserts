"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { limiters, getClientIp } from "@/lib/ratelimit";
import { calcSubtotal, calcDiscount, calcTotal } from "@/lib/pricing";
import { initializeTransaction } from "@/lib/paystack";

const checkoutSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(40),
  address: z.string().trim().min(1).max(300),
  state: z.string().trim().min(1).max(100),
  promoCode: z.string().trim().optional(),
  lines: z.array(z.object({
    productId: z.string().min(1),
    variantId: z.string().min(1).nullable(),
    quantity: z.number().int().min(1).max(99),
  })).min(1).max(50),
});

export async function checkout(input: z.infer<typeof checkoutSchema>) {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Please check the checkout fields." };
  const requestHeaders = await headers();
  const limited = await limiters.checkout.limit(getClientIp(requestHeaders));
  if (!limited.success) return { ok: false as const, error: "Too many checkout attempts. Please try again later." };

  const pricedLines: Array<{ productId: string; variantId: string | null; quantity: number; price: number; nameSnapshot: string }> = [];
  for (const line of parsed.data.lines) {
    const product = await prisma.product.findFirst({
      where: { id: line.productId, status: "PUBLISHED", brand: { published: true } },
      include: { variants: true },
    });
    if (!product) return { ok: false as const, error: "A cart item is no longer available." };
    const variant = line.variantId ? product.variants.find((item) => item.id === line.variantId) : null;
    if (line.variantId && !variant) return { ok: false as const, error: "A selected product variant is no longer available." };
    if (!product.inStock || (variant ? !variant.inStock : product.variants.length > 0 && product.variants.every((item) => !item.inStock))) {
      return { ok: false as const, error: "A cart item is out of stock." };
    }
    const price = variant ? variant.salePrice ?? variant.price : product.salePrice ?? product.price;
    pricedLines.push({
      ...line,
      price,
      nameSnapshot: variant ? `${product.name} — ${variant.label}` : product.name,
    });
  }

  let promoId: string | null = null;
  let promoCode: string | null = null;
  let discount = 0;
  if (parsed.data.promoCode) {
    const promo = await prisma.promo.findUnique({ where: { code: parsed.data.promoCode.trim().toUpperCase() } });
    if (!promo || !promo.active) return { ok: false as const, error: "Invalid promo code." };
    if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) return { ok: false as const, error: "Promo code expired." };
    if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit) return { ok: false as const, error: "Promo code has reached its limit." };
    promoId = promo.id;
    promoCode = promo.code;
  }
  const subtotal = calcSubtotal(pricedLines);
  if (promoId) {
    const promo = await prisma.promo.findUnique({ where: { id: promoId } });
    if (promo) discount = calcDiscount(promo.type, promo.value, subtotal);
  }
  const total = calcTotal(subtotal, discount);
  const paystackRef = `PSK_${crypto.randomUUID()}`;

  let orderId: string;
  try {
    const order = await prisma.$transaction(async (tx) =>
      tx.order.create({
        data: {
          source: "WEBSITE",
          status: "PENDING",
          customerName: parsed.data.name,
          customerEmail: parsed.data.email,
          customerPhone: parsed.data.phone,
          deliveryAddress: parsed.data.address,
          deliveryState: parsed.data.state,
          subtotal,
          discount,
          total,
          paymentMethod: "PAYSTACK",
          paystackRef,
          promoId,
          promoCode,
          items: {
            create: pricedLines.map((line) => ({
              productId: line.productId,
              variantId: line.variantId,
              nameSnapshot: line.nameSnapshot,
              priceSnapshot: line.price,
              quantity: line.quantity,
            })),
          },
        },
      }),
    );
    orderId = order.id;
  } catch {
    return { ok: false as const, error: "We could not create your order. Please try again." };
  }

  try {
    const data = await initializeTransaction({
      email: parsed.data.email,
      amount: total,
      reference: paystackRef,
      callbackUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/confirmation/${paystackRef}`,
      metadata: { orderId },
    });
    return { ok: true as const, data: { authorizationUrl: data.authorization_url } };
  } catch {
    return { ok: false as const, error: "Payment could not be started. Your order is saved; please try again." };
  }
}
