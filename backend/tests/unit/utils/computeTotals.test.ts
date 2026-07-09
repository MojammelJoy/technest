import { describe, it, expect } from "vitest";
import { computeSubtotal, computeSaleSavings, computeCheckoutTotals } from "@utils/computeTotals";

describe("computeSubtotal", () => {
  it("sums price * quantity across items", () => {
    const subtotal = computeSubtotal([
      { price: 10, compareAtPrice: null, quantity: 2 },
      { price: 5, compareAtPrice: null, quantity: 3 },
    ]);
    expect(subtotal).toBe(35);
  });

  it("returns 0 for an empty cart", () => {
    expect(computeSubtotal([])).toBe(0);
  });
});

describe("computeSaleSavings", () => {
  it("is 0 when nothing is on sale", () => {
    const savings = computeSaleSavings([{ price: 10, compareAtPrice: null, quantity: 1 }]);
    expect(savings).toBe(0);
  });

  it("computes the difference between compareAtPrice and price", () => {
    const savings = computeSaleSavings([{ price: 8, compareAtPrice: 10, quantity: 2 }]);
    expect(savings).toBe(4); // (10-8) * 2
  });

  it("never goes negative", () => {
    const savings = computeSaleSavings([{ price: 10, compareAtPrice: 5, quantity: 1 }]);
    expect(savings).toBe(0);
  });
});

describe("computeCheckoutTotals", () => {
  it("applies standard shipping and 8% tax below the free-shipping threshold", () => {
    const totals = computeCheckoutTotals({
      subtotal: 50,
      discountAmount: 0,
      shippingMethod: "standard",
      paymentMethod: "STRIPE",
    });
    expect(totals.shippingAmount).toBe(5.99);
    expect(totals.taxAmount).toBe(4); // 50 * 0.08
    expect(totals.codSurcharge).toBe(0);
    expect(totals.total).toBe(50 + 5.99 + 4);
  });

  it("waives shipping at or above the free-shipping threshold", () => {
    const totals = computeCheckoutTotals({
      subtotal: 150,
      discountAmount: 0,
      shippingMethod: "express",
      paymentMethod: "STRIPE",
    });
    expect(totals.shippingAmount).toBe(0);
  });

  it("applies the discount before computing shipping/tax thresholds", () => {
    const totals = computeCheckoutTotals({
      subtotal: 150,
      discountAmount: 60,
      shippingMethod: "standard",
      paymentMethod: "STRIPE",
    });
    // discounted subtotal = 90, below the 100 free-shipping threshold
    expect(totals.shippingAmount).toBe(5.99);
    expect(totals.taxAmount).toBe(7.2); // 90 * 0.08
  });

  it("never lets a discount push the discounted subtotal below 0", () => {
    const totals = computeCheckoutTotals({
      subtotal: 20,
      discountAmount: 100,
      shippingMethod: "standard",
      paymentMethod: "STRIPE",
    });
    expect(totals.taxAmount).toBe(0);
    expect(totals.total).toBeGreaterThanOrEqual(0);
  });

  it("adds a COD surcharge only for COD orders below the surcharge threshold", () => {
    const codBelowThreshold = computeCheckoutTotals({
      subtotal: 30,
      discountAmount: 0,
      shippingMethod: "standard",
      paymentMethod: "COD",
    });
    expect(codBelowThreshold.codSurcharge).toBe(2);

    const codAboveThreshold = computeCheckoutTotals({
      subtotal: 60,
      discountAmount: 0,
      shippingMethod: "standard",
      paymentMethod: "COD",
    });
    expect(codAboveThreshold.codSurcharge).toBe(0);

    const nonCodBelowThreshold = computeCheckoutTotals({
      subtotal: 30,
      discountAmount: 0,
      shippingMethod: "standard",
      paymentMethod: "STRIPE",
    });
    expect(nonCodBelowThreshold.codSurcharge).toBe(0);
  });

  it("falls back to 0 shipping cost for an unrecognized shipping method", () => {
    const totals = computeCheckoutTotals({
      subtotal: 10,
      discountAmount: 0,
      // @ts-expect-error deliberately invalid to exercise the fallback branch
      shippingMethod: "not-a-real-method",
      paymentMethod: "STRIPE",
    });
    expect(totals.shippingAmount).toBe(0);
  });
});
