"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { getCartDetails, type CartDetailsLine } from "@/lib/cart";
import { formatNaira } from "@/lib/money";

export function CartDrawer() {
  const { lines, setQuantity, remove } = useCart();
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<CartDetailsLine[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!open) return;
    void getCartDetails(lines).then((result) => {
      if (!result.ok) return;
      setDetails(result.lines);
      if (result.lines.some((line) => line.status === "removed")) setNotice("Some removed or unpublished items were dropped.");
      else setNotice("");
    });
  }, [open, lines]);

  const subtotal = details.reduce((total, line) =>
    line.status === "ok" && line.effectivePrice != null ? total + line.effectivePrice * line.quantity : total, 0);
  const blocked = details.length === 0 || details.some((line) => line.status !== "ok");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center rounded-full border border-lavender-light/50 px-3 sm:px-4 py-2 font-label text-xs sm:text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-on-primary/10 whitespace-nowrap"
        aria-label={`Open cart with ${lines.length} items`}
      >
        Cart ({lines.length})
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 text-ink-purple" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <aside className="ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Your cart</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close cart">Close</button>
            </div>
            {notice && <p className="mt-4 text-sm text-amber-800">{notice}</p>}
            <div className="mt-6 space-y-4">
              {details.map((line) => (
                <article key={`${line.productId}:${line.variantId ?? ""}`} className="flex gap-3 border-b pb-4">
                  {line.image && <Image src={line.image} alt="" width={80} height={80} sizes="80px" className="h-20 w-20 rounded object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{line.name ?? "Unavailable item"}</p>
                    {line.status === "out_of_stock" && <p className="text-sm text-red-700">Out of stock</p>}
                    {line.status === "removed" && <p className="text-sm text-red-700">Removed or unpublished</p>}
                    {line.effectivePrice != null && <p>{formatNaira(line.effectivePrice)}</p>}
                    {line.status !== "removed" && (
                      <div className="mt-2 flex items-center gap-2">
                        <button type="button" onClick={() => setQuantity(line.productId, line.variantId, line.quantity - 1)} disabled={line.quantity <= 1} aria-label="Decrease quantity">−</button>
                        <span>{line.quantity}</span>
                        <button type="button" onClick={() => setQuantity(line.productId, line.variantId, line.quantity + 1)} disabled={line.quantity >= 99} aria-label="Increase quantity">+</button>
                        <button type="button" onClick={() => remove(line.productId, line.variantId)} className="ml-auto text-sm underline">Remove</button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-6 text-xl font-bold">Subtotal: {formatNaira(subtotal)}</p>
            {blocked ? (
              <button disabled className="mt-4 w-full rounded bg-gray-300 px-4 py-3 font-bold">Checkout</button>
            ) : (
              <Link href="/checkout" className="mt-4 block rounded bg-[var(--pd-purple)] px-4 py-3 text-center font-bold text-white">Checkout</Link>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
