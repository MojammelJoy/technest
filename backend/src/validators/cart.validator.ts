import { z } from "zod";

export const addCartItemSchema = z.object({
  productId: z.string().cuid("Invalid product id"),
  variantId: z.string().cuid("Invalid variant id").optional(),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1").default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export const applyCouponSchema = z.object({
  code: z.string().min(1, "Coupon code is required").max(30).trim(),
});

export const cartItemParamSchema = z.object({
  itemId: z.string().cuid("Invalid cart item id"),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type ApplyCouponInput = z.infer<typeof applyCouponSchema>;
