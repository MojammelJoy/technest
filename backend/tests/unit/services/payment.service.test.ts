import { describe, it, expect, vi } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";

/* vi.mock() is hoisted above regular const declarations, so the mock
   functions it references must be created via vi.hoisted() to avoid a
   temporal-dead-zone error at import time. */
const { mockInitiatePayment, mockVerifyPayment } = vi.hoisted(() => ({
  mockInitiatePayment: vi.fn(),
  mockVerifyPayment: vi.fn(),
}));

vi.mock("@/services/payment/PaymentStrategyFactory", () => ({
  getPaymentStrategy: vi.fn().mockReturnValue({
    initiatePayment: mockInitiatePayment,
    verifyPayment: mockVerifyPayment,
  }),
}));

import * as paymentService from "@services/payment.service";
import { getPaymentStrategy } from "@/services/payment/PaymentStrategyFactory";
import { ForbiddenError, NotFoundError } from "@utils/AppError";

function makeOrder(overrides = {}) {
  return {
    id: "order_1",
    orderNumber: "ORD-1",
    userId: "user_1",
    total: new Prisma.Decimal(100),
    email: "a@example.com",
    firstName: "Test",
    lastName: "User",
    phone: "123",
    address: "1 Main St",
    city: "City",
    country: "US",
    paymentMethod: "STRIPE" as const,
    paymentStatus: "PENDING" as const,
    status: "PENDING" as const,
    paymentReference: null,
    ...overrides,
  };
}

describe("initiatePayment", () => {
  it("throws NotFoundError for a missing order", async () => {
    prismaMock.order.findUnique.mockResolvedValue(null);
    await expect(paymentService.initiatePayment("user_1", "missing")).rejects.toThrow(NotFoundError);
  });

  it("throws ForbiddenError when the order belongs to someone else", async () => {
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ userId: "other_user" }) as never);
    await expect(paymentService.initiatePayment("user_1", "order_1")).rejects.toThrow(ForbiddenError);
  });

  it("throws BadRequestError when the order is already paid", async () => {
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ paymentStatus: "PAID" }) as never);
    await expect(paymentService.initiatePayment("user_1", "order_1")).rejects.toThrow(/already been paid/);
  });

  it("delegates to the correct strategy and stores the provider reference", async () => {
    prismaMock.order.findUnique.mockResolvedValue(makeOrder() as never);
    mockInitiatePayment.mockResolvedValue({ status: "requires_redirect", redirectUrl: "https://x", providerReference: "ref_1" });
    prismaMock.order.update.mockResolvedValue({} as never);

    const result = await paymentService.initiatePayment("user_1", "order_1");

    expect(getPaymentStrategy).toHaveBeenCalledWith("STRIPE");
    expect(prismaMock.order.update).toHaveBeenCalledWith({
      where: { id: "order_1" },
      data: { paymentReference: "ref_1" },
    });
    expect(result.status).toBe("requires_redirect");
  });

  it("stores null when the strategy returns no provider reference", async () => {
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ paymentMethod: "COD" }) as never);
    mockInitiatePayment.mockResolvedValue({ status: "completed" });
    prismaMock.order.update.mockResolvedValue({} as never);

    await paymentService.initiatePayment("user_1", "order_1");

    expect(prismaMock.order.update).toHaveBeenCalledWith({
      where: { id: "order_1" },
      data: { paymentReference: null },
    });
  });
});

describe("handleStripeWebhook", () => {
  it("verifies via the Stripe strategy and applies a successful result", async () => {
    mockVerifyPayment.mockResolvedValue({ success: true, providerReference: "ref_1" });
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ paymentReference: "ref_1" }) as never);
    prismaMock.order.update.mockResolvedValue({} as never);

    await paymentService.handleStripeWebhook(Buffer.from("{}"), {});

    expect(getPaymentStrategy).toHaveBeenCalledWith("STRIPE");
    expect(prismaMock.order.update).toHaveBeenCalledWith({
      where: { id: "order_1" },
      data: { paymentStatus: "PAID", status: "CONFIRMED" },
    });
  });

  it("does nothing when the verification result has no provider reference", async () => {
    mockVerifyPayment.mockResolvedValue({ success: false, providerReference: "" });
    await paymentService.handleStripeWebhook(Buffer.from("{}"), {});
    expect(prismaMock.order.findUnique).not.toHaveBeenCalled();
  });

  it("does nothing when no order matches the provider reference", async () => {
    mockVerifyPayment.mockResolvedValue({ success: true, providerReference: "unknown_ref" });
    prismaMock.order.findUnique.mockResolvedValue(null);
    await paymentService.handleStripeWebhook(Buffer.from("{}"), {});
    expect(prismaMock.order.update).not.toHaveBeenCalled();
  });

  it("is a no-op when the order is already PAID (duplicate webhook delivery)", async () => {
    mockVerifyPayment.mockResolvedValue({ success: true, providerReference: "ref_1" });
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ paymentReference: "ref_1", paymentStatus: "PAID" }) as never);

    await paymentService.handleStripeWebhook(Buffer.from("{}"), {});
    expect(prismaMock.order.update).not.toHaveBeenCalled();
  });

  it("marks the order FAILED without advancing status on an unsuccessful result", async () => {
    mockVerifyPayment.mockResolvedValue({ success: false, providerReference: "ref_1" });
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ paymentReference: "ref_1" }) as never);
    prismaMock.order.update.mockResolvedValue({} as never);

    await paymentService.handleStripeWebhook(Buffer.from("{}"), {});

    expect(prismaMock.order.update).toHaveBeenCalledWith({
      where: { id: "order_1" },
      data: { paymentStatus: "FAILED" },
    });
  });

  it("does not step on order fulfillment progress beyond PENDING", async () => {
    mockVerifyPayment.mockResolvedValue({ success: true, providerReference: "ref_1" });
    prismaMock.order.findUnique.mockResolvedValue(
      makeOrder({ paymentReference: "ref_1", status: "SHIPPED" }) as never
    );
    prismaMock.order.update.mockResolvedValue({} as never);

    await paymentService.handleStripeWebhook(Buffer.from("{}"), {});

    expect(prismaMock.order.update).toHaveBeenCalledWith({
      where: { id: "order_1" },
      data: { paymentStatus: "PAID" },
    });
  });
});

describe("handleSslCommerzCallback", () => {
  it("verifies via the SSLCommerz strategy", async () => {
    mockVerifyPayment.mockResolvedValue({ success: true, providerReference: "ref_2" });
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ paymentReference: "ref_2" }) as never);
    prismaMock.order.update.mockResolvedValue({} as never);

    await paymentService.handleSslCommerzCallback({ val_id: "v1" });

    expect(getPaymentStrategy).toHaveBeenCalledWith("SSLCOMMERZ");
  });
});
