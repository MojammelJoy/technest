import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as cartService from "@services/cart.service";
import type { AddCartItemInput, UpdateCartItemInput, ApplyCouponInput } from "@validators/cart.validator";

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.getCart(req.user!.id);
  sendSuccess(res, { cart });
});

export const addItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.addItem(req.user!.id, req.body as AddCartItemInput);
  sendSuccess(res, { cart }, 201);
});

export const updateItemQuantity = asyncHandler(async (req: Request, res: Response) => {
  const { quantity } = req.body as UpdateCartItemInput;
  const cart = await cartService.updateItemQuantity(req.user!.id, req.params.itemId!, quantity);
  sendSuccess(res, { cart });
});

export const removeItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.removeItem(req.user!.id, req.params.itemId!);
  sendSuccess(res, { cart });
});

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.clearCart(req.user!.id);
  sendSuccess(res, { cart });
});

export const applyCoupon = asyncHandler(async (req: Request, res: Response) => {
  const { code } = req.body as ApplyCouponInput;
  const cart = await cartService.applyCoupon(req.user!.id, code);
  sendSuccess(res, { cart });
});

export const removeCoupon = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.removeCoupon(req.user!.id);
  sendSuccess(res, { cart });
});
