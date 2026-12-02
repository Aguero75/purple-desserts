import { describe, expect, it } from "vitest";
import { effectivePrice, calcSubtotal, calcDiscount, calcTotal } from "./pricing";

describe("pricing", () => {
  it("uses the lowest effective variant price", () => {
    expect(effectivePrice({ price: 5000, variants: [
      { price: 6000, salePrice: 5500 },
      { price: 4800, salePrice: null },
    ] })).toBe(4800);
  });

  it("uses a product sale price", () => {
    expect(effectivePrice({ price: 10000, salePrice: 7500 })).toBe(7500);
  });

  it("rounds percentage discounts and caps fixed discounts", () => {
    expect(calcDiscount("PERCENTAGE", 10, 123450)).toBe(12345);
    expect(calcDiscount("FIXED", 150000, 100000)).toBe(100000);
    expect(calcTotal(100000, 100000)).toBe(0);
  });

  it("calculates subtotal", () => {
    expect(calcSubtotal([{ price: 2500, quantity: 2 }, { price: 1000, quantity: 1 }])).toBe(6000);
  });
});
