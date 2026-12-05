"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { limiters, getClientIp } from "@/lib/ratelimit";
import { calcSubtotal, calcDiscount, calcTotal } from "@/lib/pricing";
import { initializeTransaction } from "@/lib/paystack";
import { getMerchCartName, getMerchIdFromCartId } from "@/lib/cart-item";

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
  try {
    const limited = await limiters.checkout.limit(getClientIp(requestHeaders));
    if (!limited.success) {
      return { ok: false as const, error: "Too many checkout attempts. Please try again later." };
    }
  } catch (err) {
    console.warn("[Checkout] Rate limiter unavailable, continuing:", err);
  }

const FALLBACK_SLUG_MAP: Record<string, string> = {
  "fallback-1": "grumpy-bears",
  "fallback-2": "sweet-and-sour-love",
  "fallback-3": "peach-rings",
  "fallback-4": "nut-clusters",
};

  const pricedLines: Array<{ productId: string | null; merchId: string | null; variantId: string | null; quantity: number; price: number; nameSnapshot: string }> = [];
  for (const line of parsed.data.lines) {
    const merchId = getMerchIdFromCartId(line.productId);
    if (merchId) {
      const merch = line.variantId
        ? null
        : await prisma.merch.findFirst({
            where: { id: merchId, status: "PUBLISHED", brand: { published: true } },
          });
      if (!merch) return { ok: false as const, error: "A cart item is no longer available." };
      if (!merch.inStock) return { ok: false as const, error: "A cart item is out of stock." };
      pricedLines.push({
        productId: null,
        merchId: merch.id,
        variantId: null,
        quantity: line.quantity,
        price: merch.price,
        nameSnapshot: getMerchCartName(merch.name),
      });
      continue;
    }

    const fallbackSlug = FALLBACK_SLUG_MAP[line.productId];
    const product = await prisma.product.findFirst({
      where: fallbackSlug
        ? { slug: fallbackSlug, status: "PUBLISHED", brand: { published: true } }
        : { id: line.productId, status: "PUBLISHED", brand: { published: true } },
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
      productId: product.id,
      merchId: null,
      variantId: line.variantId,
      quantity: line.quantity,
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
              merchId: line.merchId,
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

  if (!process.env.PAYSTACK_SECRET_KEY) {
    return {
      ok: false as const,
      error: "Paystack is not configured yet (missing PAYSTACK_SECRET_KEY).",
    };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  try {
    const data = await initializeTransaction({
      email: parsed.data.email,
      amount: total,
      reference: paystackRef,
      callbackUrl: `${siteUrl}/checkout/confirmation/${paystackRef}`,
      metadata: { orderId },
    });
    return { ok: true as const, data: { authorizationUrl: data.authorization_url } };
  } catch (err) {
    console.error("[Checkout] Paystack initialization failed:", err);
    const reason = err instanceof Error ? err.message : "Payment could not be started.";
    return {
      ok: false as const,
      error: `${reason} Your order is saved; please try again.`,
    };
  }
}
