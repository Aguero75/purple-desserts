import "server-only";
import crypto from "node:crypto";

export async function initializeTransaction(params: {
  email: string;
  amount: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}) {
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amount,
      reference: params.reference,
      currency: "NGN",
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
  });
  const body = await response.json();
  if (!response.ok || !body.status) throw new Error(body.message ?? "Paystack initialization failed");
  return body.data as { authorization_url: string };
}

export async function verifyTransaction(reference: string) {
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message ?? "Paystack verification failed");
  return body.data;
}

export function verifySignature(rawBody: string | Buffer, signatureHeader: string | null, secret = process.env.PAYSTACK_SECRET_KEY ?? ""): boolean {
  if (!signatureHeader) return false;
  const actual = crypto.createHmac("sha512", secret).update(rawBody).digest();
  const supplied = Buffer.from(signatureHeader, "hex");
  return actual.length === supplied.length && crypto.timingSafeEqual(actual, supplied);
}
