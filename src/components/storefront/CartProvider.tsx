"use client";

import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

export type CartLine = { productId: string; variantId: string | null; quantity: number };
type Action = { type: "hydrate"; lines: CartLine[] } | { type: "add"; line: CartLine } | { type: "setQuantity"; productId: string; variantId: string | null; quantity: number } | { type: "remove"; productId: string; variantId: string | null } | { type: "clear" };

function reducer(lines: CartLine[], action: Action): CartLine[] {
  if (action.type === "hydrate") return action.lines;
  if (action.type === "clear") return [];
  if (action.type === "add") {
    const existing = lines.find((line) => line.productId === action.line.productId && line.variantId === action.line.variantId);
    if (existing) return lines.map((line) => line === existing ? { ...line, quantity: Math.min(99, line.quantity + action.line.quantity) } : line).slice(0, 50);
    return [...lines, action.line].slice(0, 50);
  }
  if (action.type === "setQuantity") return lines.map((line) =>
    line.productId === action.productId && line.variantId === action.variantId
      ? { ...line, quantity: Math.min(99, Math.max(1, action.quantity)) }
      : line,
  );
  return lines.filter((line) => !(line.productId === action.productId && line.variantId === action.variantId));
}

const CartContext = createContext<{
  lines: CartLine[];
  add: (line: CartLine) => void;
  setQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  remove: (productId: string, variantId: string | null) => void;
  clear: () => void;
} | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("pd_cart_v1") ?? "[]");
      if (Array.isArray(stored)) dispatch({ type: "hydrate", lines: stored.slice(0, 50) });
    } catch {
      localStorage.removeItem("pd_cart_v1");
    }
  }, []);
  useEffect(() => {
    localStorage.setItem("pd_cart_v1", JSON.stringify(lines));
  }, [lines]);

  const value = useMemo(() => ({
    lines,
    add: (line: CartLine) => dispatch({ type: "add", line }),
    setQuantity: (productId: string, variantId: string | null, quantity: number) => dispatch({ type: "setQuantity", productId, variantId, quantity }),
    remove: (productId: string, variantId: string | null) => dispatch({ type: "remove", productId, variantId }),
    clear: () => dispatch({ type: "clear" }),
  }), [lines]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
