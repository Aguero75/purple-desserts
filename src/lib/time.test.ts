import { describe, expect, it } from "vitest";
import { getLagosYear, lagosDateKey } from "./time";

describe("Lagos time", () => {
  it("uses Lagos year at 31 December 23:30", () => {
    const instant = new Date("2025-12-31T22:30:00Z");
    expect(getLagosYear(instant)).toBe(2025);
    expect(lagosDateKey(instant)).toBe("2025-12-31");
  });

  it("uses the next Lagos day at 1 January 00:30", () => {
    const instant = new Date("2025-12-31T23:30:00Z");
    expect(getLagosYear(instant)).toBe(2026);
    expect(lagosDateKey(instant)).toBe("2026-01-01");
  });
});
