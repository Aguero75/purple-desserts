import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("Paystack webhook signature", () => {
  it("accepts a known HMAC signature and rejects tampering", async () => {
    process.env.PAYSTACK_SECRET_KEY = "test-key";
    const crypto = await import("node:crypto");
    const { verifySignature } = await import("./paystack");
    const body = '{"event":"charge.success"}';
    const signature = crypto.createHmac("sha512", "test-key").update(body).digest("hex");
    expect(verifySignature(body, signature)).toBe(true);
    expect(verifySignature(`${body} `, signature)).toBe(false);
  });
});
