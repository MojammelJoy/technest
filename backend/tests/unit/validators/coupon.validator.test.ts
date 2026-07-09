import { describe, it, expect } from "vitest";
import { createCouponSchema, updateCouponSchema, couponQuerySchema } from "@validators/coupon.validator";

const validCoupon = {
  code: "SAVE10",
  type: "PERCENTAGE",
  value: 10,
  description: "10% off everything",
};

describe("createCouponSchema", () => {
  it("accepts a valid percentage coupon", () => {
    expect(createCouponSchema.safeParse(validCoupon).success).toBe(true);
  });

  it("rejects a code shorter than 3 characters", () => {
    expect(createCouponSchema.safeParse({ ...validCoupon, code: "AB" }).success).toBe(false);
  });

  it("rejects a code with invalid characters", () => {
    expect(createCouponSchema.safeParse({ ...validCoupon, code: "SAVE 10%" }).success).toBe(false);
  });

  it("rejects a PERCENTAGE coupon with value over 100", () => {
    expect(createCouponSchema.safeParse({ ...validCoupon, value: 150 }).success).toBe(false);
  });

  it("accepts a PERCENTAGE coupon at exactly 100", () => {
    expect(createCouponSchema.safeParse({ ...validCoupon, value: 100 }).success).toBe(true);
  });

  it("accepts a FIXED coupon with any positive value", () => {
    expect(createCouponSchema.safeParse({ ...validCoupon, type: "FIXED", value: 500 }).success).toBe(true);
  });

  it("rejects maxDiscount on a FIXED coupon", () => {
    const result = createCouponSchema.safeParse({ ...validCoupon, type: "FIXED", value: 20, maxDiscount: 10 });
    expect(result.success).toBe(false);
  });

  it("accepts maxDiscount on a PERCENTAGE coupon", () => {
    expect(createCouponSchema.safeParse({ ...validCoupon, maxDiscount: 50 }).success).toBe(true);
  });

  it("defaults isActive to true", () => {
    expect(createCouponSchema.parse(validCoupon).isActive).toBe(true);
  });
});

describe("updateCouponSchema", () => {
  it("makes every field optional and does not apply the percentage/maxDiscount cross-field rules", () => {
    expect(updateCouponSchema.safeParse({}).success).toBe(true);
    // built from the unrefined base schema, not createCouponSchema — those
    // rules only ever applied to full-payload creation, not partial updates
    expect(updateCouponSchema.safeParse({ value: 200 }).success).toBe(true);
  });
});

describe("couponQuerySchema", () => {
  it("transforms the isActive string flag to a boolean", () => {
    expect(couponQuerySchema.parse({ isActive: "true" }).isActive).toBe(true);
    expect(couponQuerySchema.parse({ isActive: "false" }).isActive).toBe(false);
  });

  it("leaves isActive undefined when omitted", () => {
    expect(couponQuerySchema.parse({}).isActive).toBeUndefined();
  });
});
