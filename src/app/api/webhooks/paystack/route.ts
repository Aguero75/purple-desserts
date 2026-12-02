import { NextResponse } from "next/server";
import { verifySignature } from "@/lib/paystack";
import { markOrderPaid } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (event.event !== "charge.success") return NextResponse.json({ ok: true });
  try {
    if (!event.data?.reference) return NextResponse.json({ ok: true });
    await markOrderPaid(event.data.reference);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Payment confirmation failed", error);
    return NextResponse.json({ error: "Confirmation failed" }, { status: 500 });
  }
}
