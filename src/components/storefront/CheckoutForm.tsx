"use client";

import { useEffect, useState } from "react";
import {
  WarningCircle as CircleAlert,
  CreditCard,
  Info,
  Envelope as Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Tag,
  UserCircle as UserRound,
} from "@phosphor-icons/react";
import { toast } from "react-toastify";
import { LogoLoader } from "@/components/LogoLoader";
import { useCart } from "./CartProvider";
import { getCartDetails, previewPromo, type CartDetailsLine } from "@/lib/cart";
import { checkout } from "@/actions/checkout";
import { formatNaira } from "@/lib/money";

const states = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa",
  "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger",
  "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe",
  "Zamfara", "FCT",
];

export function CheckoutForm({ deliveryNote }: { deliveryNote: string }) {
  const { lines, clear } = useCart();
  const [details, setDetails] = useState<CartDetailsLine[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (lines.length === 0) {
      setDetails([]);
      setLoadingDetails(false);
      return;
    }

    let cancelled = false;
    setLoadingDetails(true);

    void getCartDetails(lines)
      .then((result) => {
        if (cancelled) return;
        if (!result.ok) {
          setDetails([]);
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
      })
      .catch(() => {
        if (cancelled) return;
        // Fallback to local metadata if server lookup fails
        const fallbackLines: CartDetailsLine[] = lines
          .filter((l) => l.meta)
          .map((l) => ({
            productId: l.productId,
            variantId: l.variantId,
            quantity: l.quantity,
            status: "ok",
            name: l.meta!.name,
            image: l.meta!.image,
            effectivePrice: l.meta!.price,
            inStock: true,
          }));
        setDetails(fallbackLines);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetails(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lines]);

  const subtotal = details.reduce(
    (total, line) =>
      line.status === "ok" && line.effectivePrice != null
        ? total + line.effectivePrice * line.quantity
        : total,
    0,
  );
  const blocked =
    loadingDetails || details.length === 0 || details.some((line) => line.status !== "ok");

  async function applyPromo() {
    setPromoError("");
    const result = await previewPromo(promoCode, lines);
    if (!result.ok) {
      setPromoError(result.error);
      setDiscount(0);
      toast.error(result.error);
      return;
    }
    setDiscount(result.discount);
    toast.success("Promo code applied!");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await checkout({
        name: String(form.get("name")),
        email: String(form.get("email")),
        phone: String(form.get("phone")),
        address: String(form.get("address")),
        state: String(form.get("state")),
        promoCode,
        lines: lines.map((line) => ({
          productId: line.productId,
          variantId: line.variantId,
          quantity: line.quantity,
        })),
      });
      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }

      clear();
      window.location.assign(result.data.authorizationUrl);
    } catch {
      setError("Payment could not be started. Please try again.");
      toast.error("Payment could not be started. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <form
        onSubmit={submit}
        className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-5 sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <h2 className="inline-flex items-center gap-2 font-headline text-title-lg text-ink-purple">
          <MapPin className="h-5 w-5 text-royal-purple" aria-hidden="true" />
          Delivery details
        </h2>
        {error && (
          <p className="flex items-start gap-2 rounded-lg bg-pink-soft p-3 font-body text-body-sm text-light-error" role="alert">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <label className="flex flex-col gap-gutter-xs">
          <span className="inline-flex items-center gap-2 font-label text-label-md text-ink-purple">
            <UserRound className="h-4 w-4 text-royal-purple" aria-hidden="true" />
            Full name
          </span>
          <input
            id="checkout-name"
            name="name"
            required
            placeholder="e.g. Chidinma Okafor"
            className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>

        <div className="grid gap-gutter-md sm:grid-cols-2">
          <label className="flex flex-col gap-gutter-xs">
            <span className="inline-flex items-center gap-2 font-label text-label-md text-ink-purple">
              <Mail className="h-4 w-4 text-royal-purple" aria-hidden="true" />
              Email address
            </span>
            <input
              id="checkout-email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="inline-flex items-center gap-2 font-label text-label-md text-ink-purple">
              <Phone className="h-4 w-4 text-royal-purple" aria-hidden="true" />
              Phone number
            </span>
            <input
              id="checkout-phone"
              name="phone"
              type="tel"
              required
              placeholder="+234 800 000 0000"
              className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
            />
          </label>
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="inline-flex items-center gap-2 font-label text-label-md text-ink-purple">
            <MapPin className="h-4 w-4 text-royal-purple" aria-hidden="true" />
            Delivery address
          </span>
          <textarea
            id="checkout-address"
            name="address"
            rows={3}
            required
            placeholder="Street address, apartment/suite, and landmark"
            className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="inline-flex items-center gap-2 font-label text-label-md text-ink-purple">
            <MapPin className="h-4 w-4 text-royal-purple" aria-hidden="true" />
            State
          </span>
          <select
            id="checkout-state"
            name="state"
            required
            defaultValue=""
            className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          >
            <option value="" disabled>
              Select state
            </option>
            {states.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </select>
        </label>

        {deliveryNote && (
          <p className="flex items-start gap-2 rounded-lg bg-lavender-mist p-3.5 font-body text-body-sm text-ink-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-royal-purple" aria-hidden="true" />
            {deliveryNote}
          </p>
        )}

        <button
          disabled={submitting || blocked}
          type="submit"
          aria-busy={submitting}
          className="mt-2 w-full rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-6 py-3 font-label text-label-lg transition-transform duration-state-change hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <LogoLoader
              label="Starting payment"
              size="sm"
              className="text-royal-purple"
            />
          ) : (
            <span className="inline-flex items-center justify-center gap-2">
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Pay with Paystack
            </span>
          )}
        </button>
      </form>

      <aside className="h-fit rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-5 sm:p-gutter-lg shadow-sm">
        <h2 className="inline-flex items-center gap-2 font-headline text-title-lg text-ink-purple">
          <ShoppingBag className="h-5 w-5 text-royal-purple" aria-hidden="true" />
          Order summary
        </h2>
        <div className="mt-4 space-y-3 border-b border-lavender-tint pb-4">
          {loadingDetails ? (
            <LogoLoader label="Loading cart items" size="sm" />
          ) : details.length === 0 ? (
            <p className="font-body text-body-sm text-ink-muted">Your cart is empty.</p>
          ) : (
            details.map((line) => (
              <div
                key={`${line.productId}:${line.variantId ?? ""}`}
                className="flex justify-between gap-3 font-body text-body-md"
              >
                <span className="text-ink-purple">
                  {line.name ?? "Unavailable"} × {line.quantity}
                </span>
                <span className="font-headline text-title-md text-royal-purple tabular-nums shrink-0">
                  {line.effectivePrice != null
                    ? formatNaira(line.effectivePrice * line.quantity)
                    : "—"}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <label className="sr-only" htmlFor="checkout-promo-code">
            Promo code
          </label>
          <input
            id="checkout-promo-code"
            value={promoCode}
            onChange={(event) => setPromoCode(event.target.value)}
            placeholder="Promo code"
            className="min-w-0 flex-1 rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60"
          />
          <button
            type="button"
            onClick={applyPromo}
            className="inline-flex items-center gap-2 rounded-full border border-royal-purple/30 bg-lavender-mist px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors"
          >
            <Tag className="h-4 w-4" aria-hidden="true" />
            Apply
          </button>
        </div>
        {promoError && <p className="mt-2 font-body text-body-sm text-light-error">{promoError}</p>}

        <div className="mt-4 space-y-1.5 font-body text-body-md text-ink-muted">
          <p className="flex justify-between">
            <span>Subtotal</span>
            <span className="tabular-nums text-ink-purple">{formatNaira(subtotal)}</span>
          </p>
          {discount > 0 && (
            <p className="flex justify-between text-light-secondary">
              <span>Discount</span>
              <span className="tabular-nums">−{formatNaira(discount)}</span>
            </p>
          )}
          <p className="pt-2 border-t border-lavender-tint flex justify-between font-headline text-title-lg text-ink-purple">
            <span>Total</span>
            <span className="tabular-nums text-royal-purple">
              {formatNaira(Math.max(0, subtotal - discount))}
            </span>
          </p>
        </div>

        {deliveryNote && (
          <p className="mt-4 font-body text-body-sm text-ink-muted">{deliveryNote}</p>
        )}
      </aside>
    </div>
  );
}
