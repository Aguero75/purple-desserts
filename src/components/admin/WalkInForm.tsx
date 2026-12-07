"use client";

import { useState } from "react";
import { createWalkInSale } from "@/actions/walk-in";
import { LogoLoader } from "@/components/LogoLoader";

type CatalogProduct = {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
  variants: Array<{ id: string; label: string; price: number; inStock: boolean }>;
};

export function WalkInForm({ products }: { products: CatalogProduct[] }) {
  const [lines, setLines] = useState([{ productId: "", variantId: "", name: "", priceNaira: "", quantity: 1 }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(index: number, patch: Partial<(typeof lines)[number]>) {
    setLines((current) => current.map((line, i) => i === index ? { ...line, ...patch } : line));
  }

  async function submit(formData: FormData) {
    setSaving(true);
    setError("");
    try {
      const result = await createWalkInSale({
        customerName: String(formData.get("customerName") ?? ""),
        customerEmail: String(formData.get("customerEmail") ?? ""),
        paymentMethod: String(formData.get("paymentMethod")),
        discountNaira: String(formData.get("discountNaira") ?? "0"),
        lines: lines.map((line) => ({
          productId: line.productId || null,
          variantId: line.variantId || null,
          name: line.name,
          priceNaira: line.priceNaira,
          quantity: Number(line.quantity),
        })),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      window.location.assign(`/admin/orders/${result.order.id}?notice=walkInCreated`);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not record the sale. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form action={submit} className="space-y-5">
      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      <div className="grid gap-3 md:grid-cols-2">
        <input name="customerName" placeholder="Customer name (optional)" className="rounded border p-2" />
        <input name="customerEmail" type="email" placeholder="Customer email (optional)" className="rounded border p-2" />
      </div>
      <div className="space-y-4">
        {lines.map((line, index) => {
          const product = products.find((item) => item.id === line.productId);
          const available = product?.variants.filter((variant) => variant.inStock) ?? [];
          return (
            <div key={index} className="grid gap-3 rounded border p-4 md:grid-cols-5">
              <select value={line.productId} onChange={(event) => update(index, { productId: event.target.value, variantId: "" })} className="rounded border p-2 md:col-span-2">
                <option value="">Custom item</option>
                {products.map((item) => <option key={item.id} value={item.id} disabled={!item.inStock || (item.variants.length > 0 && !item.variants.some((v) => v.inStock))}>{item.name}</option>)}
              </select>
              {product && available.length > 0 ? (
                <select value={line.variantId} onChange={(event) => update(index, { variantId: event.target.value })} className="rounded border p-2">
                  <option value="">Choose variant</option>
                  {available.map((variant) => <option key={variant.id} value={variant.id}>{variant.label}</option>)}
                </select>
              ) : product ? (
                <p className="p-2 text-sm">Catalogue product</p>
              ) : (
                <input value={line.name} onChange={(event) => update(index, { name: event.target.value })} placeholder="Custom item name" className="rounded border p-2" />
              )}
              {product ? (
                <p className="p-2 text-sm">{line.variantId ? available.find((v) => v.id === line.variantId)?.label : "Default price"}</p>
              ) : (
                <input value={line.priceNaira} onChange={(event) => update(index, { priceNaira: event.target.value })} type="number" min="0.01" step="0.01" placeholder="Naira price" className="rounded border p-2" />
              )}
              <input value={line.quantity} onChange={(event) => update(index, { quantity: Number(event.target.value) })} type="number" min="1" max="99" className="rounded border p-2" aria-label="Quantity" />
              {lines.length > 1 && <button type="button" className="text-sm text-red-700 underline md:col-span-5 md:justify-self-start" onClick={() => setLines((current) => current.filter((_, i) => i !== index))}>Remove line</button>}
            </div>
          );
        })}
      </div>
      <button type="button" className="underline" onClick={() => setLines((current) => [...current, { productId: "", variantId: "", name: "", priceNaira: "", quantity: 1 }])}>Add line</button>
      <div className="grid gap-3 md:grid-cols-2">
        <input name="discountNaira" type="number" min="0" step="0.01" defaultValue="0" placeholder="Fixed discount (naira)" className="rounded border p-2" />
        <select name="paymentMethod" className="rounded border p-2"><option value="CASH">Cash</option><option value="TRANSFER">Transfer</option><option value="POS">POS</option></select>
      </div>
      <button disabled={saving} className="rounded bg-purple-700 px-5 py-3 font-bold text-white disabled:opacity-50">
        {saving ? <LogoLoader label="Recording sale" size="sm" /> : "Record walk-in sale"}
      </button>
    </form>
  );
}
