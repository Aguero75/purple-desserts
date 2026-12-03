import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { formatReceiptNumber } from "./receipts";

describe("receipt number format", () => {
  it("formats sequential receipt numbers with a Lagos year", () => {
    expect(formatReceiptNumber(2026, 1)).toBe("PD-2026-0001");
    expect(formatReceiptNumber(2026, 12345)).toBe("PD-2026-12345");
  });
});
