import { describe, it, expect, vi, afterEach } from "vitest";
import { env } from "@config/env";
import { SslCommerzStrategy } from "@/services/payment/SslCommerzStrategy";
import { ServiceUnavailableError, BadRequestError } from "@utils/AppError";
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

function mockFetchResponse(body: unknown): void {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ json: () => Promise.resolve(body) } as unknown as Response)
  );
}

describe("SslCommerzStrategy", () => {
  afterEach(() => {
    env.SSLCOMMERZ_STORE_ID = undefined;
    env.SSLCOMMERZ_STORE_PASSWORD = undefined;
    vi.unstubAllGlobals();
  });

  describe("initiatePayment", () => {
    it("throws ServiceUnavailableError when not configured", async () => {
      const strategy = new SslCommerzStrategy();
      await expect(strategy.initiatePayment(context)).rejects.toThrow(ServiceUnavailableError);
    });

    it("returns a redirect result on a successful session response", async () => {
      env.SSLCOMMERZ_STORE_ID = "store1";
      env.SSLCOMMERZ_STORE_PASSWORD = "pass1";
      mockFetchResponse({ status: "SUCCESS", GatewayPageURL: "https://sandbox.sslcommerz.com/pay/abc" });

      const strategy = new SslCommerzStrategy();
      const result = await strategy.initiatePayment(context);

      expect(result.status).toBe("requires_redirect");
      if (result.status === "requires_redirect") {
        expect(result.redirectUrl).toBe("https://sandbox.sslcommerz.com/pay/abc");
        expect(result.providerReference).toMatch(/^TXN-order_1-\d+$/);
      }
    });

    it("throws ServiceUnavailableError when the session response is not SUCCESS", async () => {
      env.SSLCOMMERZ_STORE_ID = "store1";
      env.SSLCOMMERZ_STORE_PASSWORD = "pass1";
      mockFetchResponse({ status: "FAILED", failedreason: "Invalid store credentials" });

      const strategy = new SslCommerzStrategy();
      await expect(strategy.initiatePayment(context)).rejects.toThrow(ServiceUnavailableError);
    });
  });

  describe("verifyPayment", () => {
    it("throws ServiceUnavailableError when not configured", async () => {
      const strategy = new SslCommerzStrategy();
      await expect(strategy.verifyPayment({ val_id: "v1" })).rejects.toThrow(ServiceUnavailableError);
    });

    it("throws BadRequestError when val_id is missing from the callback payload", async () => {
      env.SSLCOMMERZ_STORE_ID = "store1";
      env.SSLCOMMERZ_STORE_PASSWORD = "pass1";
      const strategy = new SslCommerzStrategy();
      await expect(strategy.verifyPayment({})).rejects.toThrow(BadRequestError);
    });

    it("reports success when the validation API confirms VALID", async () => {
      env.SSLCOMMERZ_STORE_ID = "store1";
      env.SSLCOMMERZ_STORE_PASSWORD = "pass1";
      mockFetchResponse({ status: "VALID", tran_id: "TXN-order_1-123", amount: "100.00" });

      const strategy = new SslCommerzStrategy();
      const result = await strategy.verifyPayment({ val_id: "v1", tran_id: "TXN-order_1-123" });

      expect(result).toEqual({
        success: true,
        providerReference: "TXN-order_1-123",
        paidAmount: 100,
        failureReason: undefined,
      });
    });

    it("reports failure when the validation API rejects the transaction", async () => {
      env.SSLCOMMERZ_STORE_ID = "store1";
      env.SSLCOMMERZ_STORE_PASSWORD = "pass1";
      mockFetchResponse({ status: "INVALID_TRANSACTION" });

      const strategy = new SslCommerzStrategy();
      const result = await strategy.verifyPayment({ val_id: "v1", tran_id: "TXN-order_1-123" });

      expect(result.success).toBe(false);
      expect(result.failureReason).toBe("INVALID_TRANSACTION");
      expect(result.providerReference).toBe("TXN-order_1-123"); // falls back to the payload's tran_id
    });
  });
});
