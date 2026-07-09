import type { Coupon } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { toCouponResponse } from "@utils/couponMapper";
import { ConflictError, NotFoundError } from "@utils/AppError";
import type { CouponResponse } from "@/types/coupon.types";
import type { CreateCouponInput, UpdateCouponInput, CouponQueryInput } from "@validators/coupon.validator";

export interface CouponResolution {
  discountAmount: number;
  error?: string;
  /* Set only on a successful resolution — order.service.ts uses this to
     increment usageCount once the order is actually placed, not merely
     previewed while the coupon sits in a cart. */
  couponId?: string;
}

/* Replaces the old hardcoded DEMO_COUPONS lookup with a real, manageable
   database record — same discount math as before, plus usage-limit and
   expiry checks that a static constant could never support. */
export async function resolveCouponDiscount(
  couponCode: string | null | undefined,
  subtotal: number
): Promise<CouponResolution> {
  if (!couponCode) return { discountAmount: 0 };

  const coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
  if (!coupon) {
    return { discountAmount: 0, error: "Invalid coupon code. Please try again." };
  }
  if (!coupon.isActive) {
    return { discountAmount: 0, error: "This coupon is no longer active." };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { discountAmount: 0, error: "This coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    return { discountAmount: 0, error: "This coupon has reached its usage limit." };
  }

  const minSubtotal = coupon.minSubtotal?.toNumber();
  if (minSubtotal !== undefined && subtotal < minSubtotal) {
    return { discountAmount: 0, error: `This code requires a minimum order of $${minSubtotal.toFixed(2)}.` };
  }

  const value = coupon.value.toNumber();
  let rawDiscount = coupon.type === "PERCENTAGE" ? (subtotal * value) / 100 : value;

  const maxDiscount = coupon.maxDiscount?.toNumber();
  if (maxDiscount !== undefined) {
    rawDiscount = Math.min(rawDiscount, maxDiscount);
  }

  return { discountAmount: Math.min(rawDiscount, subtotal), couponId: coupon.id };
}

export async function listCoupons(query: CouponQueryInput): Promise<CouponResponse[]> {
  const coupons = await prisma.coupon.findMany({
    where: { ...(query.isActive !== undefined ? { isActive: query.isActive } : {}) },
    orderBy: { createdAt: "desc" },
  });
  return coupons.map(toCouponResponse);
}

async function findCouponOrThrow(id: string): Promise<Coupon> {
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) {
    throw new NotFoundError("Coupon not found");
  }
  return coupon;
}

export async function getCouponById(id: string): Promise<CouponResponse> {
  return toCouponResponse(await findCouponOrThrow(id));
}

export async function createCoupon(input: CreateCouponInput): Promise<CouponResponse> {
  const code = input.code.toUpperCase();
  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) {
    throw new ConflictError("A coupon with this code already exists");
  }

  const coupon = await prisma.coupon.create({ data: { ...input, code } });
  return toCouponResponse(coupon);
}

export async function updateCoupon(id: string, input: UpdateCouponInput): Promise<CouponResponse> {
  await findCouponOrThrow(id);

  const coupon = await prisma.coupon.update({
    where: { id },
    data: { ...input, ...(input.code ? { code: input.code.toUpperCase() } : {}) },
  });
  return toCouponResponse(coupon);
}

export async function deleteCoupon(id: string): Promise<void> {
  await findCouponOrThrow(id);
  await prisma.coupon.delete({ where: { id } });
}
