import "server-only";
import { after } from "next/server";
import { prisma } from "./prisma";
import { nextReceiptNumber } from "./receipts";
import { verifyTransaction } from "./paystack";
import { sendReceiptEmail, notifyAdmin } from "./notifications";

export const ORDER_TRANSITIONS = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["PACKED", "CANCELLED", "REFUNDED"],
  PACKED: ["SHIPPED", "CANCELLED", "REFUNDED"],
  SHIPPED: ["DELIVERED", "REFUNDED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
} as const;

export function canTransition(order: { source: "WEBSITE" | "WALK_IN"; status: keyof typeof ORDER_TRANSITIONS }, next: string): boolean {
  if (order.status === "PENDING" && next === "PAID") return false;
  if (order.source === "WALK_IN") return next === "CANCELLED" || next === "REFUNDED";
  return (ORDER_TRANSITIONS[order.status] as readonly string[]).includes(next);
}

export async function markOrderPaid(
  paystackRef: string,
  deps: {
    verify: (reference: string) => Promise<{ status?: string; currency?: string; amount?: number | string }>;
    now: () => Date;
    scheduleAfter?: (task: () => Promise<void>) => void;
  } = { verify: verifyTransaction, now: () => new Date() },
) {
  const scheduleAfter = deps.scheduleAfter ?? after;
  const order = await prisma.order.findUnique({
    where: { paystackRef },
    include: { items: true, promo: true },
  });
  if (!order) return { ok: false as const, reason: "not_found" };
  if (order.status !== "PENDING") {
    if (order.status === "CANCELLED" && !order.receiptNo) {
      await prisma.order.update({ where: { id: order.id }, data: { needsAttention: true, notes: `${order.notes ?? ""}\nPayment received after cancellation. Refund in Paystack.`.trim() } });
    }
    return { ok: true as const, claimed: false };
  }

  const transaction = await deps.verify(paystackRef);
  if (transaction?.status !== "success" || transaction.currency !== "NGN" || Number(transaction.amount) !== order.total) {
    await prisma.order.update({
      where: { id: order.id },
      data: { needsAttention: true, notes: `${order.notes ?? ""}\nPayment verification mismatch. Paystack amount or currency did not match the order.`.trim() },
    });
    return { ok: true as const, claimed: false, mismatch: true };
  }

  const result = await prisma.$transaction(async (tx) => {
    const claim = await tx.order.updateMany({
      where: { paystackRef, status: "PENDING" },
      data: { status: "PAID", paidAt: deps.now(), amountPaid: order.total },
    });
    if (claim.count === 0) return { claimed: false };
    const receiptNo = await nextReceiptNumber(tx, deps.now());
    await tx.order.update({ where: { id: order.id }, data: { receiptNo } });
    if (order.promoId) await tx.promo.update({ where: { id: order.promoId }, data: { usedCount: { increment: 1 } } });

    const lines = await Promise.all(order.items.map(async (item) => {
      if (item.merchId) {
        const merch = await tx.merch.findUnique({ where: { id: item.merchId } });
        return !merch || !merch.inStock;
      }
      if (!item.productId) return false;
      const product = await tx.product.findUnique({ where: { id: item.productId }, include: { variants: true } });
      if (!product) return true;
      if (!product.inStock) return true;
      if (item.variantId) return !product.variants.find((variant) => variant.id === item.variantId)?.inStock;
      return product.variants.length > 0 && product.variants.every((variant) => !variant.inStock);
    }));
    if (lines.some(Boolean)) {
      await tx.order.update({
        where: { id: order.id },
        data: { needsAttention: true, notes: `${order.notes ?? ""}\nAn item went out of stock before or during payment confirmation.`.trim() },
      });
    }
    return { claimed: true, receiptNo };
  });

  if (result.claimed) {
    const paidOrder = await prisma.order.findUnique({ where: { id: order.id }, include: { items: true, promo: true } });
    if (paidOrder) {
      scheduleAfter(() => sendReceiptEmail(paidOrder));
      scheduleAfter(() => notifyAdmin("Purple Desserts order paid", `Order ${paidOrder.receiptNo ?? paidOrder.id} was paid. Total: ${paidOrder.total}.`));
    }
  }
  return { ok: true as const, claimed: result.claimed };
}
