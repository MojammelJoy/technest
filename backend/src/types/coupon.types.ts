import type { Coupon } from "@prisma/client";

export type CouponResponse = Omit<Coupon, "value" | "minSubtotal" | "maxDiscount"> & {
  value: number;
  minSubtotal: number | null;
  maxDiscount: number | null;
};
