import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { toProductDetail, toProductSummary } from "@utils/productMapper";
import { makeProduct, makeCategory, makeBrand } from "../../helpers/fixtures";
import type { ProductWithRelations } from "@/types/product.types";

function makeProductWithRelations(overrides: Partial<ProductWithRelations> = {}): ProductWithRelations {
  return {
    ...makeProduct(),
    category: makeCategory(),
    brand: makeBrand(),
    images: [],
    specs: [],
    variants: [],
    ...overrides,
  };
}

describe("toProductSummary", () => {
  it("converts Decimal price/rating fields to numbers", () => {
    const product = makeProductWithRelations({ price: new Prisma.Decimal(99.99), rating: new Prisma.Decimal(4.2) });
    const summary = toProductSummary(product);
    expect(summary.price).toBe(99.99);
    expect(summary.rating).toBe(4.2);
  });

  it("computes discountPercent and isOnSale when compareAtPrice is higher than price", () => {
    const product = makeProductWithRelations({
      price: new Prisma.Decimal(80),
      compareAtPrice: new Prisma.Decimal(100),
    });
    const summary = toProductSummary(product);
    expect(summary.discountPercent).toBe(20);
    expect(summary.isOnSale).toBe(true);
  });

  it("has no discount when compareAtPrice is null", () => {
    const product = makeProductWithRelations({ compareAtPrice: null });
    const summary = toProductSummary(product);
    expect(summary.discountPercent).toBeNull();
    expect(summary.isOnSale).toBe(false);
  });

  it("has no discount when compareAtPrice is not actually higher than price", () => {
    const product = makeProductWithRelations({
      price: new Prisma.Decimal(100),
      compareAtPrice: new Prisma.Decimal(90),
    });
    const summary = toProductSummary(product);
    expect(summary.discountPercent).toBeNull();
    expect(summary.isOnSale).toBe(false);
  });

  it("flags low stock only when stock is positive and at/below the threshold", () => {
    expect(toProductSummary(makeProductWithRelations({ stock: 3, lowStockThreshold: 5 })).isLowStock).toBe(true);
    expect(toProductSummary(makeProductWithRelations({ stock: 0, lowStockThreshold: 5 })).isLowStock).toBe(false);
    expect(toProductSummary(makeProductWithRelations({ stock: 10, lowStockThreshold: 5 })).isLowStock).toBe(false);
  });

  it("nests category and brand summaries", () => {
    const product = makeProductWithRelations({
      category: makeCategory({ id: "cat_x", name: "Phones", slug: "phones" }),
      brand: makeBrand({ id: "brand_x", name: "Zeta", slug: "zeta", logo: "logo.png" }),
    });
    const summary = toProductSummary(product);
    expect(summary.category).toEqual({ id: "cat_x", name: "Phones", slug: "phones" });
    expect(summary.brand).toEqual({ id: "brand_x", name: "Zeta", slug: "zeta", logo: "logo.png" });
  });
});

describe("toProductDetail", () => {
  it("includes converted variant prices", () => {
    const product = makeProductWithRelations({
      variants: [
        {
          id: "variant_1",
          name: "Red / Large",
          sku: "SKU-VAR-1",
          price: new Prisma.Decimal(120),
          compareAtPrice: new Prisma.Decimal(150),
          stock: 5,
          image: null,
          isDefault: true,
          productId: "product_1",
        },
      ],
    });

    const detail = toProductDetail(product);
    expect(detail.variants).toHaveLength(1);
    expect(detail.variants[0]!.price).toBe(120);
    expect(detail.variants[0]!.compareAtPrice).toBe(150);
  });

  it("converts costPrice when present and keeps it null otherwise", () => {
    const withCost = toProductDetail(makeProductWithRelations({ costPrice: new Prisma.Decimal(50) }));
    expect(withCost.costPrice).toBe(50);

    const withoutCost = toProductDetail(makeProductWithRelations({ costPrice: null }));
    expect(withoutCost.costPrice).toBeNull();
  });
});
