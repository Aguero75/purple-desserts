"use client";

import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { getCartDetails, previewPromo, type CartDetailsLine } from "@/lib/cart";
import { checkout } from "@/actions/checkout";
import { formatNaira } from "@/lib/money";

const states = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara","FCT"];

export function CheckoutForm({ deliveryNote }: { deliveryNote: string }) {
  const { lines, clear } = useCart();
  const [details, setDetails] = useState<CartDetailsLine[]>([]);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void getCartDetails(lines).then((result) => {
      if (result.ok) setDetails(result.lines);
    });
  }, [lines]);

  const subtotal = details.reduce((total, line) =>
    line.status === "ok" && line.effectivePrice != null ? total + line.effectivePrice * line.quantity : total, 0);
  const blocked = details.length === 0 || details.some((line) => line.status !== "ok");

  async function applyPromo() {
    setPromoError("");
    const result = await previewPromo(promoCode, lines);
    if (!result.ok) {
      setPromoError(result.error);
      setDiscount(0);
      return;
    }
    setDiscount(result.discount);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const result = await checkout({
      name: String(form.get("name")),
      email: String(form.get("email")),
      phone: String(form.get("phone")),
      address: String(form.get("address")),
      state: String(form.get("state")),
      promoCode,
      lines,
    });
    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
      return;
    }
    clear();
    window.location.assign(result.data.authorizationUrl);
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_360px]">
      <form onSubmit={submit} className="grid gap-4">
        {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
        <label className="sr-only" htmlFor="checkout-name">Full name</label>
        <input id="checkout-name" name="name" required placeholder="Full name" className="rounded border p-3" />
        <label className="sr-only" htmlFor="checkout-email">Email</label>
        <input id="checkout-email" name="email" type="email" required placeholder="Email" className="rounded border p-3" />
        <label className="sr-only" htmlFor="checkout-phone">Phone</label>
        <input id="checkout-phone" name="phone" required placeholder="Phone" className="rounded border p-3" />
        <label className="sr-only" htmlFor="checkout-address">Delivery address</label>
        <textarea id="checkout-address" name="address" required placeholder="Delivery address" className="rounded border p-3" />
        <label className="sr-only" htmlFor="checkout-state">State</label>
        <select id="checkout-state" name="state" required defaultValue="" className="rounded border p-3">
          <option value="" disabled>Select state</option>
          {states.map((state) => <option key={state}>{state}</option>)}
        </select>
        <p className="rounded border bg-gray-50 p-3">{deliveryNote}</p>
        <button disabled={submitting || blocked} type="submit" className="rounded bg-[var(--pd-purple)] px-5 py-3 font-bold text-white disabled:opacity-50">
          {submitting ? "Starting payment..." : "Pay with Paystack"}
        </button>
      </form>
      <aside className="h-fit rounded-xl border p-5">
        <h2 className="text-xl font-bold">Order summary</h2>
        <div className="mt-4 space-y-2">
          {details.map((line) => (
            <div key={`${line.productId}:${line.variantId ?? ""}`} className="flex justify-between gap-3">
              <span>{line.name ?? "Unavailable"} × {line.quantity}</span>
              <span>{line.effectivePrice != null ? formatNaira(line.effectivePrice * line.quantity) : ""}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <label className="sr-only" htmlFor="checkout-promo-code">Promo code</label>
          <input id="checkout-promo-code" value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="Promo code" className="min-w-0 flex-1 rounded border px-3 py-2" />
          <button type="button" onClick={applyPromo} className="rounded border px-3">Apply</button>
        </div>
        {promoError && <p className="mt-2 text-sm text-red-700">{promoError}</p>}
        <p className="mt-4">Subtotal: {formatNaira(subtotal)}</p>
        {discount > 0 && <p>Discount: −{formatNaira(discount)}</p>}
        <p className="mt-2 text-xl font-bold">Total: {formatNaira(subtotal - discount)}</p>
        <p className="mt-4 text-sm">{deliveryNote}</p>
      </aside>
    </div>
  );
}
