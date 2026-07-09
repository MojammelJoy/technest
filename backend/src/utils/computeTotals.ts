import { SHIPPING_OPTIONS, CHECKOUT, type ShippingMethodId } from "@config/constants";
import type { PaymentMethod } from "@prisma/client";

interface PricedItem {
  price: number;
  compareAtPrice: number | null;
  quantity: number;
}

export function computeSubtotal(items: PricedItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/* Informational only ("you saved $X because these items are on sale") —
   distinct from a coupon discount, and never subtracted from the total
   twice since `price` already reflects the sale price. */
export function computeSaleSavings(items: PricedItem[]): number {
  const originalSubtotal = items.reduce((sum, item) => sum + (item.compareAtPrice ?? item.price) * item.quantity, 0);
  const subtotal = computeSubtotal(items);
  return Math.max(0, originalSubtotal - subtotal);
}

export interface CheckoutTotals {
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  codSurcharge: number;
  total: number;
}

/* Mirrors cartStore.ts's computeTotalsRaw + CheckoutPage.tsx's total
   calculation exactly (same constants, same order of operations) so a
   real order total never disagrees with the frontend's own preview. */
export function computeCheckoutTotals(params: {
  subtotal: number;
  discountAmount: number;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethod;
}): CheckoutTotals {
  const discountedSubtotal = Math.max(0, params.subtotal - params.discountAmount);

  const shippingOption = SHIPPING_OPTIONS.find((option) => option.id === params.shippingMethod);
  const shippingAmount =
    discountedSubtotal >= CHECKOUT.FREE_SHIPPING_THRESHOLD ? 0 : (shippingOption?.price ?? 0);

  const taxAmount = Math.round(discountedSubtotal * CHECKOUT.TAX_RATE * 100) / 100;

  const codSurcharge =
    params.paymentMethod === "COD" && discountedSubtotal < CHECKOUT.COD_SURCHARGE_THRESHOLD
      ? CHECKOUT.COD_SURCHARGE
      : 0;

  const total = discountedSubtotal + shippingAmount + taxAmount + codSurcharge;

  return {
    subtotal: params.subtotal,
    discountAmount: params.discountAmount,
    shippingAmount,
    taxAmount,
    codSurcharge,
    total,
  };
}
