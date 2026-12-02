import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { getAdminOrNull } from "@/lib/auth";
import { verifyReceiptToken } from "@/lib/tokens";
import { buildReceiptPdf } from "@/lib/receipts";
import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const admin = await getAdminOrNull();
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  if (!admin && (!token || !verifyReceiptToken(token, id))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order || !order.receiptNo) return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
  const settings = await getSettings();
  const pdf = await renderToBuffer(buildReceiptPdf(order, settings));
  return new NextResponse(Uint8Array.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${order.receiptNo}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
