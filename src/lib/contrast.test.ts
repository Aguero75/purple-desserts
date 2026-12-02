import { describe, expect, it } from "vitest";
import { checkTheme, contrastRatio, hexToRgb, meetsAA, pickTextColor } from "./contrast";

describe("contrast", () => {
  it("calculates known contrast ratios", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });

  it("rejects invalid hex colours", () => {
    expect(() => hexToRgb("#12")).toThrow();
  });

  it("passes and fails theme checks", () => {
    expect(checkTheme("#9C01E6", "#A8E6CF").ok).toBe(true);
    expect(checkTheme("#E40A7D", "#FFF6B7").ok).toBe(true);
    expect(checkTheme("#777777", "#777777").ok).toBe(false);
  });

  it("chooses an accessible text colour", () => {
    expect(pickTextColor("#FFFFFF")).toBe("#111111");
    expect(meetsAA(4.5)).toBe(true);
  });
});
