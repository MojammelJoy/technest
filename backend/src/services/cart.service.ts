import type { Prisma } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { toCartResponse } from "@utils/cartMapper";
import { resolveCouponDiscount } from "@services/coupon.service";
import { BadRequestError, NotFoundError } from "@utils/AppError";
import type { CartWithRelations, CartResponse } from "@/types/cart.types";
import type { AddCartItemInput } from "@validators/cart.validator";

const CART_INCLUDE = {
  items: {
    include: { product: true, variant: true },
    orderBy: { createdAt: "asc" },
  },
} satisfies Prisma.CartInclude;

async function getOrCreateCart(userId: string): Promise<CartWithRelations> {
  const existing = await prisma.cart.findUnique({ where: { userId }, include: CART_INCLUDE });
  if (existing) return existing;
  return prisma.cart.create({ data: { userId }, include: CART_INCLUDE });
}

export async function getCart(userId: string): Promise<CartResponse> {
  const cart = await getOrCreateCart(userId);
  return toCartResponse(cart);
}

export async function addItem(userId: string, input: AddCartItemInput): Promise<CartResponse> {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    include: { variants: true },
  });
  if (!product || product.status !== "PUBLISHED") {
    throw new NotFoundError("Product not found");
  }

  const variant = input.variantId ? product.variants.find((v) => v.id === input.variantId) : undefined;
  if (input.variantId && !variant) {
    throw new BadRequestError("Variant not found for this product");
  }

  const availableStock = variant ? variant.stock : product.stock;
  if (availableStock < input.quantity) {
    throw new BadRequestError(`Only ${availableStock} unit(s) of "${product.name}" available`);
  }

  const cart = await getOrCreateCart(userId);
  const existingItem = cart.items.find(
    (item) => item.productId === input.productId && item.variantId === (input.variantId ?? null)
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + input.quantity;
    if (availableStock < newQuantity) {
      throw new BadRequestError(`Only ${availableStock} unit(s) of "${product.name}" available`);
    }
    await prisma.cartItem.update({ where: { id: existingItem.id }, data: { quantity: newQuantity } });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: input.productId,
        variantId: input.variantId,
        quantity: input.quantity,
      },
    });
  }

  return getCart(userId);
}

export async function updateItemQuantity(userId: string, itemId: string, quantity: number): Promise<CartResponse> {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.find((i) => i.id === itemId);
  if (!item) {
    throw new NotFoundError("Cart item not found");
  }

  const availableStock = item.variant ? item.variant.stock : item.product.stock;
  if (availableStock < quantity) {
    throw new BadRequestError(`Only ${availableStock} unit(s) of "${item.product.name}" available`);
  }

  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
  return getCart(userId);
}

export async function removeItem(userId: string, itemId: string): Promise<CartResponse> {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.find((i) => i.id === itemId);
  if (!item) {
    throw new NotFoundError("Cart item not found");
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  return getCart(userId);
}

export async function clearCart(userId: string): Promise<CartResponse> {
  const cart = await getOrCreateCart(userId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return getCart(userId);
}

export async function applyCoupon(userId: string, code: string): Promise<CartResponse> {
  const cart = await getOrCreateCart(userId);
  const { subtotal } = await toCartResponse(cart);

  /* Only validating the code/minimum-subtotal here — the actual discount
     amount is (re)computed fresh by getCart() below on every read, so it
     never drifts if the cart contents change after the coupon is applied. */
  const { error } = await resolveCouponDiscount(code, subtotal);
  if (error) {
    throw new BadRequestError(error);
  }

  await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: code.toUpperCase() } });
  return getCart(userId);
}

export async function removeCoupon(userId: string): Promise<CartResponse> {
  const cart = await getOrCreateCart(userId);
  await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
  return getCart(userId);
}
