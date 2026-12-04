"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { LogoLoader } from "@/components/LogoLoader";
import { formatNaira } from "@/lib/money";
import { useCart } from "./CartProvider";

type ProductItem = {
  id: string;
  slug: string;
  name: string;
  brandName: string;
  brandSlug: string;
  image: string | null;
  effectivePrice: number;
  outOfStock: boolean;
  defaultVariantId?: string | null;
};

const PLACEHOLDER_BGS = [
  "bg-lavender-soft",
  "bg-pink-soft",
  "bg-peach-box",
  "bg-beige-soft",
];

export function BestSellers({ initialItems }: { initialItems: ProductItem[] }) {
  const { lines, add, setQuantity, remove } = useCart();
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
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const data = await response.json();
        setAllItems(data.products ?? []);
      } catch {
        toast.error("Could not load all products. Please try again.");
        setLoading(false);
        return;
      }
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
          const variantId = product.defaultVariantId ?? null;
          const cartLine = lines.find(
            (line) => line.productId === product.id && line.variantId === variantId,
          );

          return (
            <article
              key={product.id}
              className="h-full bg-light-surface-container-lowest rounded-lg p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm transition-transform duration-state-change ease-state-change hover:-translate-y-0.5"
            >
              <div className="flex flex-col gap-gutter-sm">
                <Link href={`/products/${product.slug}`} className="block">
                  {product.image ? (
                    <div className="aspect-square w-full rounded-md overflow-hidden bg-lavender-soft">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={600}
                        height={600}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="h-full w-full object-cover transition-transform duration-state-change hover:scale-[1.03]"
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
                </Link>

                <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-ink-muted">
                    {product.brandName}
                  </span>
                  <Link href={`/products/${product.slug}`} className="group">
                    <h3 className="font-title text-title-md text-ink-purple group-hover:text-light-secondary transition-colors duration-state-change">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="font-headline text-title-lg text-ink-purple tabular-nums">
                    {formatNaira(product.effectivePrice)}
                  </p>
                </div>
              </div>

              <div className="pt-gutter-xs mt-auto">
                {product.outOfStock ? (
                  <button
                    type="button"
                    disabled
                    className="w-full rounded-full border border-light-outline-variant bg-neutral-tint px-4 py-2 font-label text-label-md text-ink-muted opacity-70 cursor-not-allowed"
                  >
                    Out of stock
                  </button>
                ) : cartLine ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-full border border-royal-purple/25 bg-lavender-mist px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (cartLine.quantity <= 1) {
                            remove(product.id, variantId);
                            toast.info(`${product.name} removed from cart`);
                          } else {
                            const nextQty = cartLine.quantity - 1;
                            setQuantity(product.id, variantId, nextQty);
                            toast.info(`Updated ${product.name} quantity to ${nextQty}`);
                          }
                        }}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-royal-purple hover:bg-lavender-tint transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span
                        className="min-w-7 text-center font-label text-label-md text-ink-purple tabular-nums"
                        aria-label={`Quantity in cart: ${cartLine.quantity}`}
                      >
                        {cartLine.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextQty = cartLine.quantity + 1;
                          setQuantity(product.id, variantId, nextQty);
                          toast.info(`Updated ${product.name} quantity to ${nextQty}`);
                        }}
                        disabled={cartLine.quantity >= 99}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-royal-purple hover:bg-lavender-tint transition-colors disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        remove(product.id, variantId);
                        toast.info(`${product.name} removed from cart`);
                      }}
                      aria-label={`Remove ${product.name} from cart`}
                      className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant px-3 py-1.5 font-label text-label-sm text-ink-muted hover:border-light-error hover:text-light-error transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      add({
                        productId: product.id,
                        variantId,
                        quantity: 1,
                        meta: {
                          name: product.name,
                          price: product.effectivePrice,
                          image: product.image,
                        },
                      });
                      toast.success(`${product.name} added to cart`);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-royal-purple text-light-on-primary px-4 py-2.5 font-label text-label-lg transition-colors duration-state-change hover:bg-royal-purple-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-purple"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>Add to cart</span>
                  </button>
                )}
              </div>
            </article>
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
            aria-busy={loading}
            className="inline-flex items-center justify-center rounded-full border border-royal-purple/30 bg-light-surface px-6 py-2.5 font-label text-label-lg text-royal-purple transition-colors duration-state-change hover:bg-lavender-tint"
          >
            {loading
              ? <LogoLoader label="Loading products" size="sm" />
              : expanded
                ? "Show best sellers"
                : "View all products"}
          </button>
        </div>
      )}
    </div>
  );
}
