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

const PLACEHOLDER_BGS = [
  "bg-lavender-soft",
  "bg-pink-soft",
  "bg-peach-box",
  "bg-beige-soft",
];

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
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
        {items.map((product, index) => {
          const placeholderBg = PLACEHOLDER_BGS[index % PLACEHOLDER_BGS.length];
          return (
            <Link
              href={`/products/${product.slug}`}
              key={product.id}
              className="group block h-full"
            >
              <article className="h-full bg-light-surface-container-lowest rounded-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm transition-transform duration-state-change ease-state-change group-hover:-translate-y-0.5">
                {product.image ? (
                  <div className="aspect-square w-full rounded-md overflow-hidden bg-lavender-soft">
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={600}
                      height={600}
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`aspect-square w-full rounded-md ${placeholderBg} border border-dashed border-lavender-eyebrow flex items-center justify-center p-4`}
                  >
                    <span className="font-body text-body-sm text-ink-muted">
                      [Product photo]
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-ink-muted">
                    {product.brandName}
                  </span>
                  <h3 className="font-title text-title-md text-ink-purple group-hover:text-light-secondary transition-colors duration-state-change">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-headline text-title-lg text-ink-purple tabular-nums">
                      {formatNaira(product.effectivePrice)}
                    </p>
                    {product.outOfStock && (
                      <span className="font-label text-label-sm uppercase text-ink-muted">
                        Out of stock
                      </span>
                    )}
                  </div>
                </div>
              </article>
            </Link>
          );
        })}
      </div>

      {items.length > 0 && (
        <div className="flex justify-center pt-gutter-xs">
          <button
            type="button"
            onClick={toggle}
            disabled={loading}
            aria-expanded={expanded}
            className="inline-flex items-center justify-center rounded-full border border-royal-purple/30 bg-light-surface px-6 py-2.5 font-label text-label-lg text-royal-purple transition-colors duration-state-change hover:bg-lavender-tint"
          >
            {loading ? "Loading..." : expanded ? "Show best sellers" : "Browse all products"}
          </button>
        </div>
      )}
    </div>
  );
}
