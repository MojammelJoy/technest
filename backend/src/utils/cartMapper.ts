import type { CartWithRelations, CartItemWithRelations, CartResponse, CartItemResponse } from "@/types/cart.types";
import { computeSubtotal, computeSaleSavings } from "@utils/computeTotals";
import { resolveCouponDiscount } from "@services/coupon.service";

function toCartItemResponse(item: CartItemWithRelations): CartItemResponse {
  const price = item.variant ? item.variant.price.toNumber() : item.product.price.toNumber();
  const compareAtPriceDecimal = item.variant ? item.variant.compareAtPrice : item.product.compareAtPrice;
  const compareAtPrice = compareAtPriceDecimal ? compareAtPriceDecimal.toNumber() : null;
  const availableStock = item.variant ? item.variant.stock : item.product.stock;

  return {
    id: item.id,
    productId: item.productId,
    productName: item.product.name,
    productSlug: item.product.slug,
    thumbnailUrl: item.variant?.image ?? item.product.thumbnailUrl,
    variantId: item.variantId,
    variantName: item.variant?.name ?? null,
    price,
    compareAtPrice,
    quantity: item.quantity,
    availableStock,
    lineTotal: price * item.quantity,
  };
}

export async function toCartResponse(cart: CartWithRelations): Promise<CartResponse> {
  const items = cart.items.map(toCartItemResponse);
  const pricedItems = items.map((item) => ({
    price: item.price,
    compareAtPrice: item.compareAtPrice,
    quantity: item.quantity,
  }));

  const subtotal = computeSubtotal(pricedItems);
  const saleSavings = computeSaleSavings(pricedItems);
  const { discountAmount } = await resolveCouponDiscount(cart.couponCode, subtotal);

  return {
    id: cart.id,
    items,
    itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    saleSavings,
    couponCode: cart.couponCode,
    discountAmount,
    total: Math.max(0, subtotal - discountAmount),
  };
}
