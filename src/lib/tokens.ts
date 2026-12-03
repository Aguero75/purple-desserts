import "server-only";
import crypto from "node:crypto";

export function signReceiptToken(orderId: string, expiresAt: number): string {
  const secret = process.env.RECEIPT_TOKEN_SECRET ?? "";
  const message = `${orderId}.${expiresAt}`;
  const signature = crypto.createHmac("sha256", secret).update(message).digest("base64url");
  return Buffer.from(`${message}.${signature}`).toString("base64url");
}

export function verifyReceiptToken(token: string, orderId: string, now = Date.now()): boolean {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(".");
    if (parts.length !== 3) return false;
    const [tokenOrderId, expiresText, signature] = parts;
    const expiresAt = Number(expiresText);
    if (tokenOrderId !== orderId || !Number.isSafeInteger(expiresAt) || expiresAt < now) return false;
    const secret = process.env.RECEIPT_TOKEN_SECRET ?? "";
    const expected = crypto.createHmac("sha256", secret).update(`${tokenOrderId}.${expiresText}`).digest("base64url");
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    return actualBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(actualBuffer, expectedBuffer);
  } catch {
    return false;
  }
}
