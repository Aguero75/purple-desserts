import { describe, expect, it } from "vitest";
import { formatNaira, toKobo } from "./money";

describe("money", () => {
  it("converts string naira to exact kobo", () => {
    expect(toKobo("1234.56")).toBe(123456);
  });

  it("rejects unsafe fractional amounts", () => {
    expect(() => toKobo("12.345")).toThrow();
  });

  it("formats kobo with optional decimal digits", () => {
    expect(formatNaira(123456)).toBe("₦1,234.56");
    expect(formatNaira(123400)).toBe("₦1,234");
  });
});
