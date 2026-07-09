import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as wishlistService from "@services/wishlist.service";
import type { AddWishlistItemInput } from "@validators/wishlist.validator";

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  const items = await wishlistService.getWishlist(req.user!.id);
  sendSuccess(res, { items });
});

export const addItem = asyncHandler(async (req: Request, res: Response) => {
  const { productId } = req.body as AddWishlistItemInput;
  const item = await wishlistService.addItem(req.user!.id, productId);
  sendSuccess(res, { item }, 201);
});

export const removeItem = asyncHandler(async (req: Request, res: Response) => {
  await wishlistService.removeItem(req.user!.id, req.params.productId!);
  sendSuccess(res, { message: "Removed from wishlist" });
});
