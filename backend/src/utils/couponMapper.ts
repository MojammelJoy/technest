import type { Coupon } from "@prisma/client";
import type { CouponResponse } from "@/types/coupon.types";

export function toCouponResponse(coupon: Coupon): CouponResponse {
  return {
    ...coupon,
    value: coupon.value.toNumber(),
    minSubtotal: coupon.minSubtotal ? coupon.minSubtotal.toNumber() : null,
    maxDiscount: coupon.maxDiscount ? coupon.maxDiscount.toNumber() : null,
  };
}
