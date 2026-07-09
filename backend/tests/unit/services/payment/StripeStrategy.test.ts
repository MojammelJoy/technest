import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { env } from "@config/env";
import { ServiceUnavailableError } from "@utils/AppError";
import type { PaymentContext } from "@/services/payment/PaymentStrategy";

/* vi.mock() is hoisted above regular declarations, so everything its
   factory references directly (not nested in a further callback) must
   come from vi.hoisted() to avoid a temporal-dead-zone error.
   A real class, not vi.fn().mockImplementation() — `new Stripe(...)`
   needs an actual constructor, and a mock function's constructability
   under esbuild's transform (which Vitest uses instead of tsc) isn't
   reliable here. __esModule: true tells the CJS-interop shim this mock
   has a real default export, so `import Stripe from "stripe"` resolves
   to the class below instead of the whole mock module object. */
const { mockCreate, mockConstructEvent, MockStripeClient } = vi.hoisted(() => {
  const mockCreate = vi.fn();
  const mockConstructEvent = vi.fn();
  class MockStripeClient {
    checkout = { sessions: { create: mockCreate } };
    webhooks = { constructEvent: mockConstructEvent };
  }
  return { mockCreate, mockConstructEvent, MockStripeClient };
});

vi.mock("stripe", () => ({
  __esModule: true,
  default: MockStripeClient,
}));

import { StripeStrategy } from "@/services/payment/StripeStrategy";

const context: PaymentContext = {
  orderId: "order_1",
  orderNumber: "ORD-1",
  amount: 49.99,
  currency: "usd",
  customerEmail: "a@example.com",
  customerName: "Test User",
  customerPhone: "123",
  shippingAddress: { address1: "1 Main St", city: "City", country: "US" },
  successUrl: "https://frontend/success",
  cancelUrl: "https://frontend/cancel",
  ipnUrl: "https://backend/ipn",
};

describe("StripeStrategy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    env.STRIPE_SECRET_KEY = undefined;
    env.STRIPE_WEBHOOK_SECRET = undefined;
  });

  describe("initiatePayment", () => {
    it("throws ServiceUnavailableError when Stripe is not configured", async () => {
      env.STRIPE_SECRET_KEY = undefined;
      const strategy = new StripeStrategy();
      await expect(strategy.initiatePayment(context)).rejects.toThrow(ServiceUnavailableError);
    });

    it("creates a checkout session and returns a redirect result", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      mockCreate.mockResolvedValue({ id: "cs_123", url: "https://checkout.stripe.com/cs_123" });

      const strategy = new StripeStrategy();
      const result = await strategy.initiatePayment(context);

      expect(result).toEqual({
        status: "requires_redirect",
        redirectUrl: "https://checkout.stripe.com/cs_123",
        providerReference: "cs_123",
      });
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          customer_email: "a@example.com",
          client_reference_id: "order_1",
          line_items: [expect.objectContaining({ price_data: expect.objectContaining({ unit_amount: 4999 }) })],
        })
      );
    });

    it("throws ServiceUnavailableError when Stripe returns no checkout URL", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      mockCreate.mockResolvedValue({ id: "cs_123", url: null });

      const strategy = new StripeStrategy();
      await expect(strategy.initiatePayment(context)).rejects.toThrow(ServiceUnavailableError);
    });
  });

  describe("verifyPayment", () => {
    it("throws ServiceUnavailableError when the webhook secret is not configured", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      env.STRIPE_WEBHOOK_SECRET = undefined;
      const strategy = new StripeStrategy();
      await expect(strategy.verifyPayment(Buffer.from("{}"), {})).rejects.toThrow(ServiceUnavailableError);
    });

    it("throws BadRequestError when the stripe-signature header is missing", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      env.STRIPE_WEBHOOK_SECRET = "whsec_123";
      const strategy = new StripeStrategy();
      await expect(strategy.verifyPayment(Buffer.from("{}"), {})).rejects.toThrow(/Missing Stripe signature/);
    });

    it("throws BadRequestError when the payload is not a raw Buffer", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      env.STRIPE_WEBHOOK_SECRET = "whsec_123";
      const strategy = new StripeStrategy();
      await expect(
        strategy.verifyPayment({ not: "a buffer" }, { "stripe-signature": "sig" })
      ).rejects.toThrow(/raw request body/);
    });

    it("throws BadRequestError when Stripe's own signature check fails", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      env.STRIPE_WEBHOOK_SECRET = "whsec_123";
      mockConstructEvent.mockImplementation(() => {
        throw new Error("bad signature");
      });

      const strategy = new StripeStrategy();
      await expect(
        strategy.verifyPayment(Buffer.from("{}"), { "stripe-signature": "sig" })
      ).rejects.toThrow(/Invalid Stripe webhook signature/);
    });

    it("reports success for a completed checkout session", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      env.STRIPE_WEBHOOK_SECRET = "whsec_123";
      mockConstructEvent.mockReturnValue({
        type: "checkout.session.completed",
        data: { object: { id: "cs_123", payment_status: "paid", amount_total: 4999 } },
      });

      const strategy = new StripeStrategy();
      const result = await strategy.verifyPayment(Buffer.from("{}"), { "stripe-signature": "sig" });

      expect(result).toEqual({ success: true, providerReference: "cs_123", paidAmount: 49.99 });
    });

    it("reports failure for an expired checkout session", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      env.STRIPE_WEBHOOK_SECRET = "whsec_123";
      mockConstructEvent.mockReturnValue({
        type: "checkout.session.expired",
        data: { object: { id: "cs_123" } },
      });

      const strategy = new StripeStrategy();
      const result = await strategy.verifyPayment(Buffer.from("{}"), { "stripe-signature": "sig" });

      expect(result.success).toBe(false);
      expect(result.failureReason).toBe("checkout.session.expired");
    });

    it("treats unrelated event types as a no-op failure rather than erroring", async () => {
      env.STRIPE_SECRET_KEY = "sk_test_123";
      env.STRIPE_WEBHOOK_SECRET = "whsec_123";
      mockConstructEvent.mockReturnValue({ type: "payout.paid", data: { object: {} } });

      const strategy = new StripeStrategy();
      const result = await strategy.verifyPayment(Buffer.from("{}"), { "stripe-signature": "sig" });

      expect(result.success).toBe(false);
      expect(result.failureReason).toMatch(/Unhandled event type/);
    });
  });
});
