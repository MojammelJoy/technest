import type { WishlistItem } from "@prisma/client";
import type { ProductWithRelations, ProductSummaryResponse } from "@/types/product.types";

export type WishlistItemWithProduct = WishlistItem & {
  product: ProductWithRelations;
};

export interface WishlistItemResponse {
  id: string;
  productId: string;
  product: ProductSummaryResponse;
  createdAt: Date;
}
