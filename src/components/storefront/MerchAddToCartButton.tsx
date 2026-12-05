"use client";

import { toast } from "react-toastify";
import type { MerchDTO } from "@/lib/catalog";
import { createMerchCartLine } from "@/lib/cart-item";
import { useCart } from "./CartProvider";

export function MerchAddToCartButton({
  item,
  className,
  style,
}: {
  item: Pick<MerchDTO, "id" | "name" | "price" | "imageUrl" | "inStock">;
  className: string;
  style?: React.CSSProperties;
}) {
  const { add } = useCart();

  return (
    <button
      type="button"
      disabled={!item.inStock}
      className={className}
      style={style}
      onClick={() => {
        add(createMerchCartLine(item));
        toast.success(`${item.name} added to cart`);
      }}
    >
      {item.inStock ? "Add to cart" : "Out of stock"}
    </button>
  );
}
