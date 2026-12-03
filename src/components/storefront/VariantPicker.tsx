"use client";

import { useState } from "react";
import { AddToCartButton } from "./AddToCartButton";
import { formatNaira } from "@/lib/money";

export function VariantPicker({
  productId,
  productName,
  productImage,
  variants,
  outOfStock,
}: {
  productId: string;
  productName: string;
  productImage: string | null;
  variants: Array<{ id: string; label: string; price: number; salePrice: number | null; inStock: boolean }>;
  outOfStock: boolean;
}) {
  const firstAvailable = variants.find((variant) => variant.inStock);
  const [variantId, setVariantId] = useState(firstAvailable?.id ?? "");
  return (
    <>
      <fieldset className="mt-6">
        <legend className="font-bold">Choose a variant</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              disabled={!variant.inStock}
              onClick={() => setVariantId(variant.id)}
              className={`rounded border px-4 py-2 disabled:opacity-50 ${variantId === variant.id ? "ring-2 ring-[var(--pd-purple)]" : ""}`}
            >
              {variant.label} — {formatNaira(variant.salePrice ?? variant.price)}
            </button>
          ))}
        </div>
      </fieldset>
      <AddToCartButton
        productId={productId}
        variantId={variantId || undefined}
        outOfStock={outOfStock || !variantId}
        meta={{
          name: productName,
          price:
            variants.find((variant) => variant.id === variantId)?.salePrice ??
            variants.find((variant) => variant.id === variantId)?.price ??
            0,
          image: productImage,
        }}
      />
    </>
  );
}
