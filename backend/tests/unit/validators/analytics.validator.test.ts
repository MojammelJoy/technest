import { describe, it, expect } from "vitest";
import { analyticsQuerySchema } from "@validators/analytics.validator";

describe("analyticsQuerySchema", () => {
  it("defaults period to 30d", () => {
    expect(analyticsQuerySchema.parse({}).period).toBe("30d");
  });

  it("accepts every valid period", () => {
    for (const period of ["7d", "30d", "90d", "12m"]) {
      expect(analyticsQuerySchema.safeParse({ period }).success).toBe(true);
    }
  });

  it("rejects an invalid period", () => {
    expect(analyticsQuerySchema.safeParse({ period: "1y" }).success).toBe(false);
  });
});
