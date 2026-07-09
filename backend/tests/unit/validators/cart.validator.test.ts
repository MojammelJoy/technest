import { describe, it, expect } from "vitest";
import { addCartItemSchema, updateCartItemSchema, applyCouponSchema, cartItemParamSchema } from "@validators/cart.validator";

const cuid = "clh3x8f9q0000qzrmn831i7hb";

describe("addCartItemSchema", () => {
  it("defaults quantity to 1 when omitted", () => {
    const result = addCartItemSchema.parse({ productId: cuid });
    expect(result.quantity).toBe(1);
  });

  it("coerces a numeric string quantity", () => {
    const result = addCartItemSchema.parse({ productId: cuid, quantity: "3" });
    expect(result.quantity).toBe(3);
  });

  it("rejects a non-positive quantity", () => {
    expect(addCartItemSchema.safeParse({ productId: cuid, quantity: 0 }).success).toBe(false);
  });

  it("rejects an invalid productId", () => {
    expect(addCartItemSchema.safeParse({ productId: "not-a-cuid" }).success).toBe(false);
  });

  it("allows an optional variantId", () => {
    expect(addCartItemSchema.safeParse({ productId: cuid, variantId: cuid }).success).toBe(true);
  });
});

describe("updateCartItemSchema", () => {
  it("requires a positive integer quantity with no default", () => {
    expect(updateCartItemSchema.safeParse({ quantity: 5 }).success).toBe(true);
    expect(updateCartItemSchema.safeParse({}).success).toBe(false);
    expect(updateCartItemSchema.safeParse({ quantity: -1 }).success).toBe(false);
  });
});

describe("applyCouponSchema", () => {
  it("requires a non-empty code", () => {
    expect(applyCouponSchema.safeParse({ code: "SAVE10" }).success).toBe(true);
    expect(applyCouponSchema.safeParse({ code: "" }).success).toBe(false);
  });

  it("rejects a code longer than 30 characters", () => {
    expect(applyCouponSchema.safeParse({ code: "A".repeat(31) }).success).toBe(false);
  });
});

describe("cartItemParamSchema", () => {
  it("requires a valid cuid itemId", () => {
    expect(cartItemParamSchema.safeParse({ itemId: cuid }).success).toBe(true);
    expect(cartItemParamSchema.safeParse({ itemId: "bad" }).success).toBe(false);
  });
});
