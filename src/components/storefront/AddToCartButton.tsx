"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { useCart } from "./CartProvider";

export function AddToCartButton({
  productId,
  variantId,
  outOfStock,
  label,
  meta,
}: {
  productId: string;
  variantId?: string;
  outOfStock: boolean;
  label?: string;
  meta: { name: string; price: number; image: string | null };
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      disabled={outOfStock}
      onClick={() => {
        add({ productId, variantId: variantId ?? null, quantity: 1, meta });
        setAdded(true);
        toast.success("Added to cart");
      }}
      className="mt-6 w-full rounded bg-[var(--pd-purple)] px-5 py-3 font-bold text-white disabled:opacity-50"
    >
      {outOfStock ? "Out of stock" : added ? "Added to cart" : label ?? "Add to cart"}
    </button>
  );
}
