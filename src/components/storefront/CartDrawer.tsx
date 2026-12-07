"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash as Trash2,
  X,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useCart } from "./CartProvider";
import { getCartDetails, type CartDetailsLine } from "@/lib/cart";
import { formatNaira } from "@/lib/money";

export function CartDrawer() {
  const { lines, setQuantity, remove } = useCart();
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<CartDetailsLine[]>([]);
  const [validatedSignature, setValidatedSignature] = useState<string | null>(null);
  const [validationError, setValidationError] = useState("");
  const cartSignature = JSON.stringify(
    lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
  );

  useEffect(() => {
    if (!open) return;
    if (lines.length === 0) {
      setDetails([]);
      setValidatedSignature(cartSignature);
      setValidationError("");
      return;
    }

    let cancelled = false;
    setValidationError("");
    void getCartDetails(lines).then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        setValidationError(result.error);
        return;
      }
      const merged = result.lines.map((detail) => {
        if (detail.status === "removed" && detail.productId.startsWith("fallback-")) {
          const source = lines.find(
            (l) => l.productId === detail.productId && l.variantId === detail.variantId,
          );
          if (source?.meta) {
            return {
              ...detail,
              status: "ok" as const,
              name: source.meta.name,
              image: source.meta.image,
              effectivePrice: source.meta.price,
              inStock: true,
            };
          }
        }
        return detail;
      });
      setDetails(merged);
      setValidatedSignature(cartSignature);
    }).catch(() => {
      if (!cancelled) setValidationError("Could not verify cart items. Please close and try again.");
    });

    return () => {
      cancelled = true;
    };
  }, [open, lines, cartSignature]);

  const totalCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const currentDetails = validatedSignature === cartSignature ? details : null;
  const displayDetails: CartDetailsLine[] = lines.map((line) => {
    const validatedLine = currentDetails?.find(
      (detail) => detail.productId === line.productId && detail.variantId === line.variantId,
    );
    if (validatedLine) return validatedLine;

    return {
      ...line,
      status: line.meta ? "ok" : "removed",
      name: line.meta?.name ?? null,
      image: line.meta?.image ?? null,
      effectivePrice: line.meta?.price ?? null,
      inStock: Boolean(line.meta),
    };
  });
  const subtotal = displayDetails.reduce(
    (total, line) =>
      line.status === "ok" && line.effectivePrice != null
        ? total + line.effectivePrice * line.quantity
        : total,
    0,
  );
  const blocked =
    currentDetails === null ||
    displayDetails.length === 0 ||
    displayDetails.some((line) => line.status !== "ok");
  const notice = validationError
    ? validationError
    : currentDetails === null && lines.length > 0
      ? "Checking item availability and prices…"
      : displayDetails.some((line) => line.status === "removed")
        ? "Some removed or unpublished items were dropped."
        : "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-lavender-light/50 px-3 sm:px-4 py-2 font-label text-xs sm:text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-on-primary/10 whitespace-nowrap"
        aria-label={`Open cart with ${totalCount} items`}
      >
        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
        Cart ({totalCount})
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/40 text-ink-purple"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <aside className="ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-5 flex flex-col">
            <div className="flex items-center justify-between border-b border-light-outline-variant/40 pb-3">
              <h2 className="font-headline text-title-lg text-ink-purple">Your cart</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close cart"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-muted hover:bg-lavender-mist hover:text-ink-purple transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {notice && <p className="mt-4 text-sm text-amber-800">{notice}</p>}
            <div className="mt-6 space-y-4 flex-1">
              {displayDetails.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <ShoppingBag className="h-8 w-8 text-ink-muted/60" aria-hidden="true" />
                  <p className="font-body text-body-md text-ink-muted">
                    Your cart is currently empty.
                  </p>
                </div>
              ) : (
                displayDetails.map((line) => (
                  <article
                    key={`${line.productId}:${line.variantId ?? ""}`}
                    className="flex gap-3 border-b border-light-outline-variant/40 pb-4"
                  >
                    {line.image && (
                      <Image
                        src={line.image}
                        alt={line.name ?? ""}
                        width={80}
                        height={80}
                        sizes="80px"
                        className="h-20 w-20 rounded-md object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-title-md text-ink-purple truncate">
                        {line.name ?? "Unavailable item"}
                      </p>
                      {line.status === "out_of_stock" && (
                        <p className="text-sm text-red-700">Out of stock</p>
                      )}
                      {line.status === "removed" && (
                        <p className="text-sm text-red-700">Removed or unpublished</p>
                      )}
                      {line.effectivePrice != null && (
                        <p className="font-headline text-title-md text-ink-purple tabular-nums">
                          {formatNaira(line.effectivePrice)}
                        </p>
                      )}
                      {line.status !== "removed" && (
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const nextQty = line.quantity - 1;
                              setQuantity(line.productId, line.variantId, nextQty);
                              toast.info(`Updated ${line.name ?? "item"} quantity to ${nextQty}`);
                            }}
                            disabled={line.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-lavender-mist disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-6 text-center font-label text-label-md tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextQty = line.quantity + 1;
                              setQuantity(line.productId, line.variantId, nextQty);
                              toast.info(`Updated ${line.name ?? "item"} quantity to ${nextQty}`);
                            }}
                            disabled={line.quantity >= 99}
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-lavender-mist disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              remove(line.productId, line.variantId);
                              toast.info(`${line.name ?? "Item"} removed from cart`);
                            }}
                            className="ml-auto inline-flex items-center gap-1 text-sm text-ink-muted underline hover:text-light-error"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
            <div className="border-t border-light-outline-variant/40 pt-4 mt-4">
              <p className="font-headline text-title-lg text-ink-purple flex items-center justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatNaira(subtotal)}</span>
              </p>
              {blocked ? (
                <button
                  disabled
                  className="mt-4 w-full rounded-full bg-gray-200 px-4 py-3 font-label text-label-lg text-gray-500 cursor-not-allowed"
                >
                  <span className="inline-flex items-center gap-2">
                    Checkout
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              ) : (
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-royal-purple px-4 py-3 text-center font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors"
                >
                  Checkout
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
