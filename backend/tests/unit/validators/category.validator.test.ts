import { describe, it, expect } from "vitest";
import { createCategorySchema, updateCategorySchema, categoryQuerySchema } from "@validators/category.validator";

describe("createCategorySchema", () => {
  it("accepts a minimal valid category", () => {
    expect(createCategorySchema.safeParse({ name: "Laptops" }).success).toBe(true);
  });

  it("rejects a name shorter than 2 characters", () => {
    expect(createCategorySchema.safeParse({ name: "L" }).success).toBe(false);
  });

  it("rejects a malformed slug", () => {
    expect(createCategorySchema.safeParse({ name: "Laptops", slug: "Not Valid!" }).success).toBe(false);
  });

  it("accepts a well-formed slug", () => {
    expect(createCategorySchema.safeParse({ name: "Laptops", slug: "laptops" }).success).toBe(true);
  });

  it("defaults isActive to true and sortOrder to 0", () => {
    const result = createCategorySchema.parse({ name: "Laptops" });
    expect(result.isActive).toBe(true);
    expect(result.sortOrder).toBe(0);
  });

  it("rejects an invalid image URL", () => {
    expect(createCategorySchema.safeParse({ name: "Laptops", image: "not-a-url" }).success).toBe(false);
  });
});

describe("updateCategorySchema", () => {
  it("makes every field optional", () => {
    expect(updateCategorySchema.safeParse({}).success).toBe(true);
  });
});

describe("categoryQuerySchema", () => {
  it("transforms isActive to a boolean and accepts an optional parentId", () => {
    expect(categoryQuerySchema.parse({ isActive: "false" }).isActive).toBe(false);
    expect(categoryQuerySchema.safeParse({}).success).toBe(true);
  });
});
