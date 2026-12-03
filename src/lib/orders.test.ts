import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { canTransition, ORDER_TRANSITIONS } from "./orders";

describe("order transitions", () => {
  it("enforces every website transition", () => {
    type OrderStatus = keyof typeof ORDER_TRANSITIONS;
    const allowed: Record<OrderStatus, readonly OrderStatus[]> = {
      PENDING: ["CANCELLED"],
      PAID: ["PACKED", "CANCELLED", "REFUNDED"],
      PACKED: ["SHIPPED", "CANCELLED", "REFUNDED"],
      SHIPPED: ["DELIVERED", "REFUNDED"],
      DELIVERED: ["REFUNDED"],
      CANCELLED: [],
      REFUNDED: [],
    };
    const statuses = Object.keys(ORDER_TRANSITIONS) as OrderStatus[];
    for (const status of statuses) {
      for (const next of statuses) {
        expect(canTransition({ source: "WEBSITE", status }, next)).toBe(allowed[status].includes(next));
      }
    }
  });

  it("restricts walk-in orders to cancellation or refund", () => {
    expect(canTransition({ source: "WALK_IN", status: "PAID" }, "CANCELLED")).toBe(true);
    expect(canTransition({ source: "WALK_IN", status: "PAID" }, "REFUNDED")).toBe(true);
    expect(canTransition({ source: "WALK_IN", status: "PAID" }, "PACKED")).toBe(false);
    expect(canTransition({ source: "WALK_IN", status: "CANCELLED" }, "REFUNDED")).toBe(true);
  });
});
