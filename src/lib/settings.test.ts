import { describe, expect, it } from "vitest";
import { buildWhatsAppLink, socialsSchema } from "./settings";

describe("settings", () => {
  it("accepts optional social strings", () => {
    expect(socialsSchema.safeParse({ instagram: "@purple" }).success).toBe(true);
  });

  it("builds a valid WhatsApp link", () => {
    expect(buildWhatsAppLink("+234 800 123 4567", "Hello")).toBe(
      "https://wa.me/2348001234567?text=Hello",
    );
  });

  it("falls back when WhatsApp number is missing or short", () => {
    expect(buildWhatsAppLink("", "Hello")).toBeNull();
    expect(buildWhatsAppLink("123", "Hello")).toBeNull();
  });
});
