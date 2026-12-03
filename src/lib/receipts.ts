import "server-only";
import fs from "node:fs";
import path from "node:path";
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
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

const COLORS = {
  royalPurple: "#2D0852",
  royalPurpleBright: "#621BB0",
  bubblegumPink: "#F765A3",
  lavenderMist: "#F7F3FD",
  lavenderTint: "#EFE8FC",
  lavenderLight: "#E6D9FF",
  warmCream: "#FDF6EC",
  peachBox: "#FCDCC2",
  inkPurple: "#260747",
  inkMuted: "#5C536B",
  secondary: "#AC2867",
  error: "#BA1A1A",
  errorBg: "#FCE4EF",
  white: "#FFFFFF",
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: COLORS.white,
    color: COLORS.inkPurple,
    fontSize: 10,
    lineHeight: 1.45,
    paddingBottom: 32,
  },
  topStripe: {
    height: 6,
    backgroundColor: COLORS.bubblegumPink,
  },
  header: {
    backgroundColor: COLORS.royalPurple,
    paddingHorizontal: 32,
    paddingVertical: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    width: 46,
    height: 46,
    borderRadius: 10,
    objectFit: "cover",
  },
  brandName: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 2,
  },
  slogan: {
    color: COLORS.lavenderLight,
    fontSize: 9.5,
  },
  receiptMetaRight: {
    alignItems: "flex-end",
  },
  receiptBadge: {
    backgroundColor: COLORS.bubblegumPink,
    color: COLORS.royalPurple,
    fontSize: 8,
    fontWeight: "bold",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    marginBottom: 6,
  },
  receiptNo: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "bold",
  },
  receiptDate: {
    color: COLORS.lavenderLight,
    fontSize: 9,
    marginTop: 2,
  },
  body: {
    paddingHorizontal: 32,
    paddingTop: 20,
  },
  statusBanner: {
    backgroundColor: COLORS.errorBg,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
    alignItems: "center",
  },
  statusBannerText: {
    color: COLORS.error,
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  infoGrid: {
    backgroundColor: COLORS.lavenderMist,
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 18,
  },
  infoCol: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: COLORS.inkMuted,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 9.5,
    color: COLORS.inkPurple,
    marginBottom: 2,
  },
  tableHeader: {
    backgroundColor: COLORS.lavenderTint,
    borderRadius: 6,
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  tableHeaderText: {
    fontSize: 8.5,
    fontWeight: "bold",
    color: COLORS.royalPurple,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lavenderTint,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  colItem: { flex: 4 },
  colQty: { flex: 1, textAlign: "center" },
  colUnit: { flex: 1.5, textAlign: "right" },
  colAmount: { flex: 1.5, textAlign: "right", fontWeight: "bold" },
  totalsWrapper: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  totalsBox: {
    width: 245,
    backgroundColor: COLORS.warmCream,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.peachBox,
    padding: 14,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  totalLabel: {
    fontSize: 9.5,
    color: COLORS.inkMuted,
  },
  totalValue: {
    fontSize: 9.5,
    color: COLORS.inkPurple,
  },
  discountText: {
    fontSize: 9.5,
    color: COLORS.secondary,
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.peachBox,
    marginTop: 6,
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  grandTotalLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: COLORS.inkPurple,
  },
  grandTotalValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.royalPurple,
  },
  footer: {
    marginTop: 28,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.lavenderTint,
    alignItems: "center",
  },
  footerNote: {
    fontSize: 9.5,
    color: COLORS.inkPurple,
    textAlign: "center",
    marginBottom: 4,
  },
  footerBrand: {
    fontSize: 8.5,
    color: COLORS.inkMuted,
    textAlign: "center",
  },
});

type ReceiptOrder = {
  receiptNo: string | null;
  status: string;
  paidAt: Date | null;
  createdAt: Date;
  customerName?: string | null;
  customerEmail?: string | null;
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

function getLogoPath(): string | null {
  const candidate = path.join(process.cwd(), "public", "assets", "purple_logo.jpeg");
  return fs.existsSync(candidate) ? candidate : null;
}

export function buildReceiptPdf(order: ReceiptOrder, settings?: ReceiptSettings | null) {
  const statusMark =
    order.status === "CANCELLED" ? "VOID" : order.status === "REFUNDED" ? "REFUNDED" : null;
  const businessName = settings?.businessName?.trim() || "Purple Desserts Limited";
  const logoPath = getLogoPath();
  const grandTotal = order.total + order.deliveryFee;

  return React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(View, { style: styles.topStripe }),

      // Header Banner
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(
          View,
          { style: styles.brandRow },
          logoPath && React.createElement(Image, { src: logoPath, style: styles.logo }),
          React.createElement(
            View,
            null,
            React.createElement(Text, { style: styles.brandName }, businessName),
            React.createElement(Text, { style: styles.slogan }, "Sweet things, made in Lagos."),
          ),
        ),
        React.createElement(
          View,
          { style: styles.receiptMetaRight },
          React.createElement(Text, { style: styles.receiptBadge }, "OFFICIAL RECEIPT"),
          React.createElement(Text, { style: styles.receiptNo }, order.receiptNo ?? "—"),
          React.createElement(
            Text,
            { style: styles.receiptDate },
            formatLagosDate(order.paidAt ?? order.createdAt),
          ),
        ),
      ),

      // Main Body
      React.createElement(
        View,
        { style: styles.body },
        statusMark &&
          React.createElement(
            View,
            { style: styles.statusBanner },
            React.createElement(Text, { style: styles.statusBannerText }, `STATUS: ${statusMark}`),
          ),

        // Company & Order Info Grid
        React.createElement(
          View,
          { style: styles.infoGrid },
          React.createElement(
            View,
            { style: styles.infoCol },
            React.createElement(Text, { style: styles.infoLabel }, "From"),
            React.createElement(Text, { style: styles.infoText }, businessName),
            settings?.address &&
              React.createElement(Text, { style: styles.infoText }, settings.address),
            settings?.contactPhone &&
              React.createElement(Text, { style: styles.infoText }, settings.contactPhone),
            settings?.contactEmail &&
              React.createElement(Text, { style: styles.infoText }, settings.contactEmail),
            settings?.nafdacNumber &&
              React.createElement(
                Text,
                { style: styles.infoText },
                `NAFDAC: ${settings.nafdacNumber}`,
              ),
          ),
          React.createElement(
            View,
            { style: styles.infoCol },
            React.createElement(Text, { style: styles.infoLabel }, "Order Details"),
            order.customerName &&
              React.createElement(
                Text,
                { style: styles.infoText },
                `Customer: ${order.customerName}`,
              ),
            order.customerEmail &&
              React.createElement(
                Text,
                { style: styles.infoText },
                `Email: ${order.customerEmail}`,
              ),
            React.createElement(
              Text,
              { style: styles.infoText },
              `Payment: ${order.paymentMethod ?? "PAYSTACK"}`,
            ),
            React.createElement(
              Text,
              { style: styles.infoText },
              `Status: ${order.status}`,
            ),
          ),
        ),

        // Items Table Header
        React.createElement(
          View,
          { style: styles.tableHeader },
          React.createElement(Text, { style: [styles.tableHeaderText, styles.colItem] }, "Item"),
          React.createElement(Text, { style: [styles.tableHeaderText, styles.colQty] }, "Qty"),
          React.createElement(
            Text,
            { style: [styles.tableHeaderText, styles.colUnit] },
            "Unit Price",
          ),
          React.createElement(
            Text,
            { style: [styles.tableHeaderText, styles.colAmount] },
            "Amount",
          ),
        ),

        // Items Table Rows
        React.createElement(
          View,
          null,
          order.items.map((item) =>
            React.createElement(
              View,
              { style: styles.tableRow, key: item.id },
              React.createElement(Text, { style: styles.colItem }, item.nameSnapshot),
              React.createElement(Text, { style: styles.colQty }, String(item.quantity)),
              React.createElement(
                Text,
                { style: styles.colUnit },
                formatNaira(item.priceSnapshot),
              ),
              React.createElement(
                Text,
                { style: styles.colAmount },
                formatNaira(item.priceSnapshot * item.quantity),
              ),
            ),
          ),
        ),

        // Totals Summary Box
        React.createElement(
          View,
          { style: styles.totalsWrapper },
          React.createElement(
            View,
            { style: styles.totalsBox },
            React.createElement(
              View,
              { style: styles.totalRow },
              React.createElement(Text, { style: styles.totalLabel }, "Subtotal"),
              React.createElement(Text, { style: styles.totalValue }, formatNaira(order.subtotal)),
            ),
            order.discount > 0 &&
              React.createElement(
                View,
                { style: styles.totalRow },
                React.createElement(Text, { style: styles.totalLabel }, "Discount"),
                React.createElement(
                  Text,
                  { style: styles.discountText },
                  `-${formatNaira(order.discount)}`,
                ),
              ),
            React.createElement(
              View,
              { style: styles.totalRow },
              React.createElement(
                Text,
                { style: styles.totalLabel },
                `Delivery (${order.deliveryFeePaid ? "Paid" : "Unpaid"})`,
              ),
              React.createElement(
                Text,
                { style: styles.totalValue },
                formatNaira(order.deliveryFee),
              ),
            ),
            React.createElement(
              View,
              { style: styles.grandTotalRow },
              React.createElement(Text, { style: styles.grandTotalLabel }, "Grand Total"),
              React.createElement(Text, { style: styles.grandTotalValue }, formatNaira(grandTotal)),
            ),
          ),
        ),

        // Footer
        React.createElement(
          View,
          { style: styles.footer },
          React.createElement(
            Text,
            { style: styles.footerNote },
            settings?.receiptFooter?.trim() || "Thank you for your purchase!",
          ),
          React.createElement(
            Text,
            { style: styles.footerBrand },
            `${businessName} — Sweet things, made in Lagos.`,
          ),
        ),
      ),
    ),
  );
}
