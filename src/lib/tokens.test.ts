import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
process.env.RECEIPT_TOKEN_SECRET = "test-secret";

describe("receipt tokens", () => {
  it("recognizes valid, tampered, expired and wrong-order tokens", async () => {
    const { signReceiptToken, verifyReceiptToken } = await import("./tokens");
    const now = 1000000;
    const token = signReceiptToken("order-1", now + 10000);
    expect(verifyReceiptToken(token, "order-1", now)).toBe(true);
    expect(verifyReceiptToken(`${token}x`, "order-1", now)).toBe(false);
    expect(verifyReceiptToken(token, "order-2", now)).toBe(false);
    expect(verifyReceiptToken(token, "order-1", now + 20000)).toBe(false);
  });
});
