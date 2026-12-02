import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("creates a kebab-case slug", () => {
    expect(slugify("Dr. Jiggles Gummies")).toBe("dr-jiggles-gummies");
  });
});
