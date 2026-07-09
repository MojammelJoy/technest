import { describe, it, expect } from "vitest";
import { createBrandSchema, updateBrandSchema, brandQuerySchema } from "@validators/brand.validator";

describe("createBrandSchema", () => {
  it("accepts a minimal valid brand", () => {
    expect(createBrandSchema.safeParse({ name: "Acme" }).success).toBe(true);
  });

  it("rejects a name shorter than 2 characters", () => {
    expect(createBrandSchema.safeParse({ name: "A" }).success).toBe(false);
  });

  it("rejects a foundedYear before 1800", () => {
    expect(createBrandSchema.safeParse({ name: "Acme", foundedYear: 1500 }).success).toBe(false);
  });

  it("rejects a foundedYear in the future", () => {
    expect(createBrandSchema.safeParse({ name: "Acme", foundedYear: new Date().getFullYear() + 1 }).success).toBe(false);
  });

  it("accepts a foundedYear this year", () => {
    expect(createBrandSchema.safeParse({ name: "Acme", foundedYear: new Date().getFullYear() }).success).toBe(true);
  });

  it("rejects an invalid website URL", () => {
    expect(createBrandSchema.safeParse({ name: "Acme", website: "not-a-url" }).success).toBe(false);
  });

  it("defaults isFeatured to false", () => {
    expect(createBrandSchema.parse({ name: "Acme" }).isFeatured).toBe(false);
  });
});

describe("updateBrandSchema", () => {
  it("makes every field optional", () => {
    expect(updateBrandSchema.safeParse({}).success).toBe(true);
  });
});

describe("brandQuerySchema", () => {
  it("transforms isActive and isFeatured flags to booleans", () => {
    const result = brandQuerySchema.parse({ isActive: "true", isFeatured: "false" });
    expect(result.isActive).toBe(true);
    expect(result.isFeatured).toBe(false);
  });
});
