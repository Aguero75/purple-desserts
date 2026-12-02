"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatNaira } from "@/lib/money";

type ProductItem = {
  id: string;
  slug: string;
  name: string;
  brandName: string;
  brandSlug: string;
  image: string | null;
  effectivePrice: number;
  outOfStock: boolean;
};

export function BestSellers({ initialItems }: { initialItems: ProductItem[] }) {
  const [expanded, setExpanded] = useState(false);
  const [allItems, setAllItems] = useState<ProductItem[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (!allItems) {
      setLoading(true);
      const response = await fetch("/api/products");
      const data = await response.json();
      setAllItems(data.products ?? []);
      setLoading(false);
    }
    setExpanded(true);
  }

  const items = expanded ? allItems ?? [] : initialItems;

  return (
    <div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
        {items.map((product) => (
          <article className="overflow-hidden rounded-xl border" key={product.id}>
            {product.image && (
              <Image src={product.image} alt={product.name} width={600} height={600} sizes="(max-width: 640px) 100vw, 25vw" className="aspect-square w-full object-cover" />
            )}
            <div className="p-4">
              <p className="text-xs">{product.brandName}</p>
              <h3 className="font-bold">{product.name}</h3>
              <p>{formatNaira(product.effectivePrice)}</p>
              {product.outOfStock ? (
                <button disabled className="mt-3 w-full rounded border px-3 py-2 opacity-60">Out of stock</button>
              ) : (
                <Link href={`/products/${product.slug}`} className="mt-3 block rounded bg-black px-3 py-2 text-center text-white">View product</Link>
              )}
            </div>
          </article>
        ))}
      </div>
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        aria-expanded={expanded}
        className="glow-button mx-auto mt-8 block rounded-full border-2 border-[var(--pd-pink)] px-6 py-3 font-bold"
      >
        {loading ? "Loading..." : expanded ? "Collapse products" : "Browse all products"}
      </button>
    </div>
  );
}
