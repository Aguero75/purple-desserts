import { describe, expect, it } from "vitest";
import { getCatalogImageUrl, getEffectivePrice, isOutOfStock } from "./catalog";

describe("catalog helpers", () => {
  it("uses the available SVG for legacy placeholder image paths", () => {
    expect(getCatalogImageUrl("/placeholder-brand.png")).toBe("/placeholder-brand.svg");
    expect(getCatalogImageUrl("https://cdn.example.com/brand.jpg")).toBe("https://cdn.example.com/brand.jpg");
  });

  it("uses a lower variant effective price", () => {
    expect(getEffectivePrice({
      price: 10000,
      variants: [
        { price: 5000, salePrice: 4000 },
        { price: 4500, salePrice: null },
      ],
    })).toBe(4000);
  });

  it("marks a product out of stock only when all variants are unavailable", () => {
    expect(isOutOfStock({ inStock: true, variants: [{ inStock: true }, { inStock: false }] })).toBe(false);
    expect(isOutOfStock({ inStock: true, variants: [{ inStock: false }, { inStock: false }] })).toBe(true);
    expect(isOutOfStock({ inStock: false })).toBe(true);
  });

  it("uses a product sale price when there are no variants", () => {
    expect(getEffectivePrice({ price: 10000, salePrice: 7500 })).toBe(7500);
  });
});
