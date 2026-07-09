import { describe, it, expect } from "vitest";
import { generateOrderNumber } from "@utils/orderNumber";

describe("generateOrderNumber", () => {
  it("matches the ORD-YYYYMMDD-XXXXXX format", () => {
    expect(generateOrderNumber()).toMatch(/^ORD-\d{8}-[0-9A-F]{6}$/);
  });

  it("generates a different suffix on every call", () => {
    const a = generateOrderNumber();
    const b = generateOrderNumber();
    expect(a).not.toBe(b);
  });
});
