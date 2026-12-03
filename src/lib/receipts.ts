import "server-only";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import React from "react";
import { getLagosYear, formatLagosDate } from "./time";
import { formatNaira } from "./money";
import type { Prisma } from "@prisma/client";

export async function nextReceiptNumber(tx: Prisma.TransactionClient, now = new Date()) {
  const year = getLagosYear(now);
  const rows = await tx.$queryRaw<Array<{ lastValue: number }>>`
    INSERT INTO "ReceiptCounter" ("year", "lastValue") VALUES (${year}, 1)
    ON CONFLICT ("year") DO UPDATE SET "lastValue" = "ReceiptCounter"."lastValue" + 1
    RETURNING "lastValue"
  `;
  const lastValue = Number(rows[0].lastValue);
  return formatReceiptNumber(year, lastValue);
}

export function formatReceiptNumber(year: number, lastValue: number) {
  return `PD-${year}-${String(lastValue).padStart(4, "0")}`;
}

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 11, lineHeight: 1.5 },
  title: { fontSize: 22, marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#ddd", paddingVertical: 5 },
});

type ReceiptOrder = {
  receiptNo: string | null;
  status: string;
  paidAt: Date | null;
  createdAt: Date;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  deliveryFeePaid: boolean;
  total: number;
  paymentMethod: string | null;
  items: Array<{ id: string; nameSnapshot: string; priceSnapshot: number; quantity: number }>;
};

type ReceiptSettings = {
  businessName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
  nafdacNumber?: string | null;
  receiptFooter?: string | null;
};

export function buildReceiptPdf(order: ReceiptOrder, settings?: ReceiptSettings | null) {
  const statusMark = order.status === "CANCELLED" ? "VOID" : order.status === "REFUNDED" ? "REFUNDED" : null;
  return React.createElement(Document, null,
    React.createElement(Page, { size: "A4", style: styles.page },
      React.createElement(Text, { style: styles.title }, `${settings?.businessName ?? "Purple Desserts"} Receipt`),
      settings?.address && React.createElement(Text, null, settings.address),
      settings?.contactPhone && React.createElement(Text, null, settings.contactPhone),
      settings?.contactEmail && React.createElement(Text, null, settings.contactEmail),
      settings?.nafdacNumber && React.createElement(Text, null, `NAFDAC: ${settings.nafdacNumber}`),
      statusMark && React.createElement(Text, null, statusMark),
      React.createElement(Text, null, `Receipt: ${order.receiptNo}`),
      React.createElement(Text, null, `Date: ${formatLagosDate(order.paidAt ?? order.createdAt)}`),
      React.createElement(View, null, order.items.map((item) =>
        React.createElement(View, { style: styles.row, key: item.id },
          React.createElement(Text, null, `${item.nameSnapshot} × ${item.quantity}`),
          React.createElement(Text, null, formatNaira(item.priceSnapshot * item.quantity)),
        ),
      )),
      React.createElement(Text, null, `Subtotal: ${formatNaira(order.subtotal)}`),
      React.createElement(Text, null, `Discount: ${formatNaira(order.discount)}`),
      React.createElement(Text, null, `Delivery: ${formatNaira(order.deliveryFee)} (${order.deliveryFeePaid ? "Paid" : "Unpaid"})`),
      React.createElement(Text, null, `Grand total: ${formatNaira(order.total + order.deliveryFee)}`),
      React.createElement(Text, null, `Payment: ${order.paymentMethod ?? "PAYSTACK"}`),
      settings?.receiptFooter && React.createElement(Text, null, settings.receiptFooter),
    ),
  );
}
