import { prisma } from "@lib/prisma";
import { PRODUCT_INCLUDE } from "@services/product.service";
import { toProductSummary } from "@utils/productMapper";
import { BadRequestError, NotFoundError } from "@utils/AppError";
import type { WishlistItemResponse, WishlistItemWithProduct } from "@/types/wishlist.types";

function toWishlistItemResponse(item: WishlistItemWithProduct): WishlistItemResponse {
  return {
    id: item.id,
    productId: item.productId,
    product: toProductSummary(item.product),
    createdAt: item.createdAt,
  };
}

export async function getWishlist(userId: string): Promise<WishlistItemResponse[]> {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    include: { product: { include: PRODUCT_INCLUDE } },
    orderBy: { createdAt: "desc" },
  });
  return items.map(toWishlistItemResponse);
}

export async function addItem(userId: string, productId: string): Promise<WishlistItemResponse> {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new BadRequestError("Product not found");
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (existing) {
    throw new BadRequestError("This product is already in your wishlist");
  }

  const item = await prisma.wishlistItem.create({
    data: { userId, productId },
    include: { product: { include: PRODUCT_INCLUDE } },
  });
  return toWishlistItemResponse(item);
}

export async function removeItem(userId: string, productId: string): Promise<void> {
  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (!existing) {
    throw new NotFoundError("This product isn't in your wishlist");
  }
  await prisma.wishlistItem.delete({ where: { id: existing.id } });
}
