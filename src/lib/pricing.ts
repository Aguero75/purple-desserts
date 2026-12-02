export function effectivePrice(item: { price: number; salePrice?: number | null; variants?: Array<{ price: number; salePrice?: number | null }> }): number {
  if (item.variants?.length) {
    return item.variants.reduce((minimum, variant) => Math.min(minimum, variant.salePrice ?? variant.price), Number.POSITIVE_INFINITY);
  }
  return item.salePrice ?? item.price;
}

export function calcSubtotal(lines: Array<{ price: number; quantity: number }>): number {
  return lines.reduce((total, line) => total + line.price * line.quantity, 0);
}

export function calcDiscount(type: "PERCENTAGE" | "FIXED", value: number, subtotal: number): number {
  if (!Number.isSafeInteger(subtotal) || subtotal <= 0) return 0;
  const discount = type === "PERCENTAGE"
    ? Math.round((subtotal * value) / 100)
    : value;
  return Math.max(0, Math.min(subtotal, discount));
}

export function calcTotal(subtotal: number, discount: number): number {
  return Math.max(0, subtotal - discount);
}
