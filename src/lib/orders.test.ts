import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { canTransition } from "./orders";

describe("order transitions", () => {
  it("allows the complete website status table", () => {
    expect(canTransition({ source: "WEBSITE", status: "PENDING" }, "CANCELLED")).toBe(true);
    expect(canTransition({ source: "WEBSITE", status: "PENDING" }, "PAID")).toBe(false);
    expect(canTransition({ source: "WEBSITE", status: "PAID" }, "PACKED")).toBe(true);
    expect(canTransition({ source: "WEBSITE", status: "DELIVERED" }, "REFUNDED")).toBe(true);
  });

  it("restricts walk-in orders to cancellation or refund", () => {
    expect(canTransition({ source: "WALK_IN", status: "PAID" }, "CANCELLED")).toBe(true);
    expect(canTransition({ source: "WALK_IN", status: "PAID" }, "PACKED")).toBe(false);
  });
});
