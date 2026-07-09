import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as couponService from "@services/coupon.service";
import type { CreateCouponInput, UpdateCouponInput, CouponQueryInput } from "@validators/coupon.validator";

export const listCoupons = asyncHandler(async (req: Request, res: Response) => {
  const coupons = await couponService.listCoupons(req.query as unknown as CouponQueryInput);
  sendSuccess(res, { coupons });
});

export const getCouponById = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await couponService.getCouponById(req.params.id!);
  sendSuccess(res, { coupon });
});

export const createCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await couponService.createCoupon(req.body as CreateCouponInput);
  sendSuccess(res, { coupon }, 201);
});

export const updateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await couponService.updateCoupon(req.params.id!, req.body as UpdateCouponInput);
  sendSuccess(res, { coupon });
});

export const deleteCoupon = asyncHandler(async (req: Request, res: Response) => {
  await couponService.deleteCoupon(req.params.id!);
  sendSuccess(res, { message: "Coupon deleted successfully" });
});
