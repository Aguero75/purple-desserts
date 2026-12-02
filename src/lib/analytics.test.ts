import { describe, expect, it } from "vitest";
import { calculateRevenue, getLagosDateRange } from "./analytics";

describe("analytics calculations", () => {
  it("counts revenue statuses and paid delivery fees only", () => {
    expect(calculateRevenue([
      { status: "PAID", total: 10000, deliveryFee: 500, deliveryFeePaid: true },
      { status: "PACKED", total: 20000, deliveryFee: 1000, deliveryFeePaid: false },
      { status: "CANCELLED", total: 5000, deliveryFee: 400, deliveryFeePaid: true },
      { status: "REFUNDED", total: 9000, deliveryFee: 0, deliveryFeePaid: false },
    ])).toEqual({ revenue: 30500, orders: 2, averageOrderValue: 15250 });
  });

  it("returns zero average when no orders qualify", () => {
    expect(calculateRevenue([]).averageOrderValue).toBe(0);
  });

  it("uses Lagos calendar day boundaries", () => {
    const range = getLagosDateRange("today", new Date("2026-12-02T10:00:00Z"));
    expect(range.start.toISOString()).toBe("2026-12-01T23:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-12-02T23:00:00.000Z");
  });
});
