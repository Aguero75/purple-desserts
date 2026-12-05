import { describe, expect, it } from "vitest";
import { createMerchCartLine, getMerchCartName, getMerchIdFromCartId } from "./cart-item";

describe("merch cart items", () => {
  it("creates a merch cart line and reads its merch ID", () => {
    const line = createMerchCartLine({
      id: "merch-123",
      name: "Plush Blind Box",
      price: 2500,
      imageUrl: "/blind-box.png",
    });

    expect(line).toEqual({
      productId: "merch:merch-123",
      variantId: null,
      quantity: 1,
      meta: {
        name: "Plush Blind Box",
        price: 2500,
        image: "/blind-box.png",
      },
    });
    expect(getMerchIdFromCartId(line.productId)).toBe("merch-123");
    expect(getMerchIdFromCartId("product-123")).toBeNull();
  });

  it("identifies blind box orders as random character selections", () => {
    expect(getMerchCartName("Plush Blind Box")).toBe(
      "Plush Blind Box (character chosen at random, based on availability)",
    );
    expect(getMerchCartName("Red Mood Hoodie")).toBe("Red Mood Hoodie");
  });
});
