import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { toCouponResponse } from "@utils/couponMapper";
import { makeCoupon } from "../../helpers/fixtures";

describe("toCouponResponse", () => {
  it("converts value/minSubtotal/maxDiscount Decimals to numbers", () => {
    const coupon = makeCoupon({
      value: new Prisma.Decimal(15),
      minSubtotal: new Prisma.Decimal(50),
      maxDiscount: new Prisma.Decimal(30),
    });
    const response = toCouponResponse(coupon);
    expect(response.value).toBe(15);
    expect(response.minSubtotal).toBe(50);
    expect(response.maxDiscount).toBe(30);
  });

  it("keeps minSubtotal/maxDiscount null when not set", () => {
    const coupon = makeCoupon({ minSubtotal: null, maxDiscount: null });
    const response = toCouponResponse(coupon);
    expect(response.minSubtotal).toBeNull();
    expect(response.maxDiscount).toBeNull();
  });

  it("passes through non-Decimal fields unchanged", () => {
    const coupon = makeCoupon({ code: "WELCOME20", isActive: false });
    const response = toCouponResponse(coupon);
    expect(response.code).toBe("WELCOME20");
    expect(response.isActive).toBe(false);
  });
});
