import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.stubEnv("PAYSTACK_SECRET_KEY", "test-key");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Paystack webhook signature", () => {
  it("accepts a known HMAC signature and rejects tampering", async () => {
    const crypto = await import("node:crypto");
    const { verifySignature } = await import("./paystack");
    const body = '{"event":"charge.success"}';
    const signature = crypto.createHmac("sha512", "test-key").update(body).digest("hex");
    expect(verifySignature(body, signature)).toBe(true);
    expect(verifySignature(`${body} `, signature)).toBe(false);
  });
});

describe("Paystack transaction initialization", () => {
  it("returns the Paystack-hosted checkout URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: true,
          data: { authorization_url: "https://checkout.paystack.com/example" },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { initializeTransaction } = await import("./paystack");

    const result = await initializeTransaction({
      email: "customer@example.com",
      amount: 125000,
      reference: "PSK_test",
      callbackUrl: "https://shop.example.com/checkout/confirmation/PSK_test",
      metadata: { orderId: "order-test" },
    });

    expect(result.authorization_url).toBe("https://checkout.paystack.com/example");
    const [, request] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(request.body))).toMatchObject({
      amount: 125000,
      currency: "NGN",
      reference: "PSK_test",
      callback_url: "https://shop.example.com/checkout/confirmation/PSK_test",
    });
  });

  it.each([
    "https://checkout.example.com/session",
    "http://checkout.paystack.com/session",
  ])("rejects a non-Paystack checkout URL: %s", async (authorizationUrl) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ status: true, data: { authorization_url: authorizationUrl } }), {
          status: 200,
        }),
      ),
    );
    const { initializeTransaction } = await import("./paystack");

    await expect(
      initializeTransaction({
        email: "customer@example.com",
        amount: 125000,
        reference: "PSK_test",
        callbackUrl: "https://shop.example.com/checkout/confirmation/PSK_test",
        metadata: {},
      }),
    ).rejects.toThrow("Paystack returned an invalid checkout URL");
  });
});
