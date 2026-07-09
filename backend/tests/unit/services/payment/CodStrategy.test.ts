import { describe, it, expect } from "vitest";
import { CodStrategy } from "@/services/payment/CodStrategy";
import type { PaymentContext } from "@/services/payment/PaymentStrategy";

const context: PaymentContext = {
  orderId: "order_1",
  orderNumber: "ORD-1",
  amount: 100,
  currency: "usd",
  customerEmail: "a@example.com",
  customerName: "Test User",
  customerPhone: "123",
  shippingAddress: { address1: "1 Main St", city: "City", country: "US" },
  successUrl: "https://frontend/success",
  cancelUrl: "https://frontend/cancel",
  ipnUrl: "https://backend/ipn",
};

describe("CodStrategy", () => {
  it("completes immediately with a COD-prefixed reference", async () => {
    const strategy = new CodStrategy();
    const result = await strategy.initiatePayment(context);
    expect(result).toEqual({ status: "completed", providerReference: "COD-ORD-1" });
  });

  it("verifyPayment always reports failure since COD has no callback", async () => {
    const strategy = new CodStrategy();
    const result = await strategy.verifyPayment();
    expect(result.success).toBe(false);
  });
});
