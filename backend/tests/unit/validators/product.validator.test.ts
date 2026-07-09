import { describe, it, expect } from "vitest";
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  adminProductQuerySchema,
  curatedProductQuerySchema,
} from "@validators/product.validator";

const cuid = "clh3x8f9q0000qzrmn831i7hb";

const validProduct = {
  name: "Test Laptop",
  sku: "sku-001",
  shortDescription: "A great laptop for everyone",
  description: "A great laptop with lots of features and specifications listed here",
  price: 999.99,
  thumbnailUrl: "https://example.com/img.jpg",
  categoryId: cuid,
  brandId: cuid,
};

describe("createProductSchema", () => {
  it("accepts a minimal valid product", () => {
    const result = createProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
  });

  it("uppercases the sku", () => {
    const result = createProductSchema.parse(validProduct);
    expect(result.sku).toBe("SKU-001");
  });

  it("defaults status to DRAFT and stock to 0", () => {
    const result = createProductSchema.parse(validProduct);
    expect(result.status).toBe("DRAFT");
    expect(result.stock).toBe(0);
  });

  it("rejects a name shorter than 3 characters", () => {
    expect(createProductSchema.safeParse({ ...validProduct, name: "AB" }).success).toBe(false);
  });

  it("rejects a non-positive price", () => {
    expect(createProductSchema.safeParse({ ...validProduct, price: 0 }).success).toBe(false);
  });

  it("rejects an invalid categoryId", () => {
    expect(createProductSchema.safeParse({ ...validProduct, categoryId: "bad" }).success).toBe(false);
  });

  it("rejects compareAtPrice that is not greater than price", () => {
    const result = createProductSchema.safeParse({ ...validProduct, price: 100, compareAtPrice: 100 });
    expect(result.success).toBe(false);
  });

  it("accepts compareAtPrice greater than price", () => {
    const result = createProductSchema.safeParse({ ...validProduct, price: 80, compareAtPrice: 100 });
    expect(result.success).toBe(true);
  });

  it("validates nested images/specs/variants", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      images: [{ url: "https://example.com/a.jpg", alt: "Front view" }],
      specs: [{ label: "RAM", value: "16GB" }],
      variants: [{ name: "Red", sku: "SKU-RED", price: 100 }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects an image with an invalid url", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      images: [{ url: "not-a-url", alt: "Front view" }],
    });
    expect(result.success).toBe(false);
  });
});

describe("updateProductSchema", () => {
  it("makes every field optional", () => {
    expect(updateProductSchema.safeParse({}).success).toBe(true);
  });

  it("still validates the shape of any field that is provided", () => {
    expect(updateProductSchema.safeParse({ price: -5 }).success).toBe(false);
  });
});

describe("productQuerySchema", () => {
  it("defaults sortBy to newest", () => {
    expect(productQuerySchema.parse({}).sortBy).toBe("newest");
  });

  it("transforms inStock/isFeatured/isNew/isBestseller/isOnSale string flags to booleans", () => {
    const result = productQuerySchema.parse({ inStock: "true", isFeatured: "false" });
    expect(result.inStock).toBe(true);
    expect(result.isFeatured).toBe(false);
  });

  it("leaves boolean flags undefined when omitted", () => {
    const result = productQuerySchema.parse({});
    expect(result.inStock).toBeUndefined();
  });

  it("rejects maxPrice less than minPrice", () => {
    expect(productQuerySchema.safeParse({ minPrice: "100", maxPrice: "50" }).success).toBe(false);
  });

  it("accepts maxPrice equal to minPrice", () => {
    expect(productQuerySchema.safeParse({ minPrice: "50", maxPrice: "50" }).success).toBe(true);
  });

  it("rejects an unrecognized sortBy value", () => {
    expect(productQuerySchema.safeParse({ sortBy: "cheapest" }).success).toBe(false);
  });
});

describe("adminProductQuerySchema", () => {
  it("accepts every product status as a filter, including omitted (all statuses)", () => {
    expect(adminProductQuerySchema.safeParse({ status: "DRAFT" }).success).toBe(true);
    expect(adminProductQuerySchema.safeParse({}).success).toBe(true);
  });

  it("still enforces the maxPrice >= minPrice rule", () => {
    expect(adminProductQuerySchema.safeParse({ minPrice: "100", maxPrice: "10" }).success).toBe(false);
  });
});

describe("curatedProductQuerySchema", () => {
  it("defaults limit to 8", () => {
    expect(curatedProductQuerySchema.parse({}).limit).toBe(8);
  });

  it("rejects a limit above 50", () => {
    expect(curatedProductQuerySchema.safeParse({ limit: "51" }).success).toBe(false);
  });
});
