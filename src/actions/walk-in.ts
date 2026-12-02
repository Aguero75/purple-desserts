"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nextReceiptNumber } from "@/lib/receipts";
import { toKobo } from "@/lib/money";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sendReceiptEmail } from "@/lib/notifications";

const lineSchema = z.object({
  productId: z.string().optional().nullable(),
  variantId: z.string().optional().nullable(),
  name: z.string().trim().optional(),
  priceNaira: z.string().optional(),
  quantity: z.number().int().min(1).max(99),
});

const walkInSchema = z.object({
  customerName: z.string().trim().max(120).optional(),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  paymentMethod: z.enum(["CASH", "TRANSFER", "POS"]),
  discountNaira: z.string(),
  lines: z.array(lineSchema).min(1).max(50),
});

export async function createWalkInSale(input: unknown) {
  await requireAdmin();
  const parsed = walkInSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Please check the sale details." };

  let discount: number;
  try { discount = toKobo(parsed.data.discountNaira || "0"); }
  catch { return { ok: false as const, error: "Discount must be a valid naira amount." }; }

  const items: Array<{ productId: string | null; variantId: string | null; nameSnapshot: string; priceSnapshot: number; quantity: number }> = [];
  for (const line of parsed.data.lines) {
    if (line.productId) {
      const product = await prisma.product.findUnique({ where: { id: line.productId }, include: { variants: true } });
      if (!product) return { ok: false as const, error: "A selected product no longer exists." };
      const variant = line.variantId ? product.variants.find((item) => item.id === line.variantId) : null;
      if (product.variants.length > 0 && !variant) return { ok: false as const, error: `Choose a variant for ${product.name}.` };
      if (line.variantId && !variant) return { ok: false as const, error: "A selected variant no longer exists." };
      if (!product.inStock || (variant ? !variant.inStock : product.variants.length > 0 && product.variants.every((item) => !item.inStock))) {
        return { ok: false as const, error: `${product.name} is out of stock.` };
      }
      items.push({
        productId: product.id,
        variantId: variant?.id ?? null,
        nameSnapshot: variant ? `${product.name} — ${variant.label}` : product.name,
        priceSnapshot: variant ? variant.salePrice ?? variant.price : product.salePrice ?? product.price,
        quantity: line.quantity,
      });
    } else {
      let priceSnapshot: number;
      try { priceSnapshot = toKobo(line.priceNaira ?? ""); }
      catch { return { ok: false as const, error: "Custom item price must be valid." }; }
      const nameSnapshot = (line.name ?? "").trim();
      if (!nameSnapshot || priceSnapshot < 1) return { ok: false as const, error: "Custom items need a name and a price greater than zero." };
      items.push({ productId: null, variantId: null, nameSnapshot, priceSnapshot, quantity: line.quantity });
    }
  }

  const subtotal = items.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0);
  if (discount > subtotal) discount = subtotal;
  const total = subtotal - discount;
  const now = new Date();
  const order = await prisma.$transaction(async (tx) => {
    const receiptNo = await nextReceiptNumber(tx, now);
    return tx.order.create({
      data: {
        source: "WALK_IN",
        status: "PAID",
        receiptNo,
        customerName: parsed.data.customerName || null,
        customerEmail: parsed.data.customerEmail || null,
        subtotal,
        discount,
        total,
        amountPaid: total,
        paymentMethod: parsed.data.paymentMethod,
        paidAt: now,
        items: { create: items },
      },
      select: { id: true, receiptNo: true },
    });
  });
  if (parsed.data.customerEmail) {
    const receiptOrder = await prisma.order.findUnique({ where: { id: order.id }, include: { items: true } });
    if (receiptOrder) after(() => sendReceiptEmail(receiptOrder));
  }
  revalidatePath("/admin/walk-in");
  revalidatePath("/admin/orders");
  return { ok: true as const, order };
}
