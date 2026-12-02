import "server-only";
import { Resend } from "resend";
import { prisma } from "./prisma";
import { signReceiptToken } from "./tokens";

export async function notifyAdmin(subject: string, text: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const setting = await prisma.setting.findUnique({ where: { id: "global" } });
  const to = setting?.contactEmail;
  if (!apiKey || !to) {
    console.warn("Admin notification skipped: missing Resend configuration");
    return;
  }
  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "Purple Desserts <orders@example.com>",
      to,
      subject,
      text,
    });
  } catch (error) {
    console.error("Failed to send admin notification", error);
  }
}

export async function sendReceiptEmail(order: {
  id: string;
  customerEmail: string | null;
  receiptNo: string | null;
  total: number;
  items: Array<{ nameSnapshot: string; quantity: number; priceSnapshot: number }>;
}): Promise<void> {
  if (!order.customerEmail) return;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  try {
    const expiresAt = Date.now() + 90 * 24 * 60 * 60 * 1000;
    const token = signReceiptToken(order.id, expiresAt);
    const pdfUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/api/receipts/${order.id}/pdf?token=${encodeURIComponent(token)}`;
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "Purple Desserts <orders@example.com>",
      to: order.customerEmail,
      subject: `Your Purple Desserts receipt ${order.receiptNo ?? ""}`,
      text: [
        "Thank you for your order.",
        `Receipt: ${order.receiptNo ?? ""}`,
        ...order.items.map((item) => `${item.nameSnapshot} × ${item.quantity}: ${(item.priceSnapshot * item.quantity / 100).toLocaleString("en-NG", { style: "currency", currency: "NGN" })}`),
        `Total: ${(order.total / 100).toLocaleString("en-NG", { style: "currency", currency: "NGN" })}`,
        `View receipt PDF: ${pdfUrl}`,
      ].join("\n"),
    });
  } catch (error) {
    console.error("Failed to send receipt email", error);
  }
}
