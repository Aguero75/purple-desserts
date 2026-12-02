"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canTransition } from "@/lib/orders";
import { markOrderPaid } from "@/lib/orders";
import { revalidatePath } from "next/cache";
import { toKobo } from "@/lib/money";
import { sendReceiptEmail } from "@/lib/notifications";

export async function transitionOrder(id: string, nextStatus: string) {
  await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id }, select: { id: true, source: true, status: true } });
  if (!order || !canTransition(order, nextStatus)) return { ok: false as const, error: "That status change is not allowed." };
  const result = await prisma.order.updateMany({
    where: { id, status: order.status },
    data: { status: nextStatus as never },
  });
  if (result.count !== 1) return { ok: false as const, error: "Order status changed; reload and try again." };
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true as const };
}

const orderEditsSchema = z.object({
  deliveryFee: z.number().int().min(0).max(2147483647),
  deliveryFeePaid: z.boolean(),
  notes: z.string().max(5000),
});

export async function updateOrderDetails(id: string, input: unknown) {
  await requireAdmin();
  const parsed = orderEditsSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Invalid order details." };
  await prisma.order.update({
    where: { id },
    data: parsed.data,
  });
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  return { ok: true as const };
}

export async function updateOrderDetailsFromForm(id: string, formData: FormData) {
  await requireAdmin();
  const parsed = orderEditsSchema.safeParse({
    deliveryFee: (() => {
      try { return toKobo(String(formData.get("deliveryFee") ?? "0")); } catch { return -1; }
    })(),
    deliveryFeePaid: formData.get("deliveryFeePaid") === "on",
    notes: String(formData.get("notes") ?? ""),
  });
  if (!parsed.success) return { ok: false as const, error: "Invalid order details." };
  await prisma.order.update({ where: { id }, data: parsed.data });
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  return { ok: true as const };
}

export async function verifyOrderPayment(id: string) {
  await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id }, select: { paystackRef: true, source: true, status: true } });
  if (!order?.paystackRef || order.source !== "WEBSITE" || order.status !== "PENDING") {
    return { ok: false as const, error: "This order cannot be verified." };
  }
  const result = await markOrderPaid(order.paystackRef);
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true as const, result };
}

export async function clearOrderAttention(id: string) {
  await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id }, select: { notes: true } });
  if (!order) return { ok: false as const, error: "Order not found." };
  await prisma.order.update({
    where: { id },
    data: {
      needsAttention: false,
      notes: `${order.notes ?? ""}\nAttention flag cleared by admin at ${new Date().toISOString()}`.trim(),
    },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true as const };
}

export async function resendReceipt(orderId: string) {
  await requireAdmin();
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order?.receiptNo || !order.customerEmail) return { ok: false as const, error: "A receipt and customer email are required." };
  await sendReceiptEmail(order);
  return { ok: true as const };
}

