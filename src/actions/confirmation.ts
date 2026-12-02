"use server";

import { prisma } from "@/lib/prisma";
import { markOrderPaid } from "@/lib/orders";

export async function getConfirmationStatus(paystackRef: string) {
  const order = await prisma.order.findUnique({
    where: { paystackRef },
    select: { status: true, receiptNo: true },
  });
  return order;
}

export async function verifyConfirmation(paystackRef: string) {
  return markOrderPaid(paystackRef);
}
