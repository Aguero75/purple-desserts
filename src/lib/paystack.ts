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
  if (!response.ok || !isRecord(body) || body.status !== true) {
    const message = isRecord(body) && typeof body.message === "string"
      ? body.message
      : "Paystack initialization failed";
    throw new Error(message);
  }

  const data = isRecord(body.data) ? body.data : null;
  if (typeof data?.authorization_url !== "string") {
    throw new Error("Paystack did not return a checkout URL");
  }

  const authorizationUrl = new URL(data.authorization_url);
  const hostname = authorizationUrl.hostname.toLowerCase();
  if (
    authorizationUrl.protocol !== "https:" ||
    (hostname !== "paystack.com" && !hostname.endsWith(".paystack.com"))
  ) {
    throw new Error("Paystack returned an invalid checkout URL");
  }

  return { authorization_url: authorizationUrl.toString() };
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
