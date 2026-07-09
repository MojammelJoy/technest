import { z } from "zod";

export const addWishlistItemSchema = z.object({
  productId: z.string().cuid("Invalid product id"),
});

export const productIdParamSchema = z.object({
  productId: z.string().cuid("Invalid product id"),
});

export type AddWishlistItemInput = z.infer<typeof addWishlistItemSchema>;
