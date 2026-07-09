import { prisma } from "@lib/prisma";
import { env } from "@config/env";
import { logger } from "@config/logger";
import { getPaymentStrategy } from "@/services/payment/PaymentStrategyFactory";
import type { PaymentContext, PaymentVerificationResult, InitiatePaymentResult } from "@/services/payment/PaymentStrategy";
import { BadRequestError, ForbiddenError, NotFoundError } from "@utils/AppError";

function buildIpnUrl(): string {
  return `${env.APP_URL}/api/${env.API_VERSION}/payments/callback/sslcommerz`;
}

export async function initiatePayment(userId: string, orderId: string): Promise<InitiatePaymentResult> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new NotFoundError("Order not found");
  }
  if (order.userId !== userId) {
    throw new ForbiddenError("You do not have access to this order");
  }
  if (order.paymentStatus === "PAID") {
    throw new BadRequestError("This order has already been paid");
  }

  const context: PaymentContext = {
    orderId: order.id,
    orderNumber: order.orderNumber,
    amount: order.total.toNumber(),
    currency: "usd",
    customerEmail: order.email,
    customerName: `${order.firstName} ${order.lastName}`,
    customerPhone: order.phone,
    shippingAddress: { address1: order.address, city: order.city, country: order.country },
    successUrl: `${env.FRONTEND_URL}/order-success`,
    cancelUrl: `${env.FRONTEND_URL}/checkout`,
    ipnUrl: buildIpnUrl(),
  };

  const strategy = getPaymentStrategy(order.paymentMethod);
  const result = await strategy.initiatePayment(context);

  await prisma.order.update({
    where: { id: order.id },
    data: { paymentReference: result.providerReference ?? null },
  });

  return result;
}

/* Shared by both the Stripe webhook and the SSLCommerz IPN handlers —
   each strategy resolves its own provider payload down to the same
   PaymentVerificationResult shape, so applying the result to an order
   is provider-agnostic from this point on. */
async function applyPaymentResult(result: PaymentVerificationResult): Promise<void> {
  if (!result.providerReference) {
    logger.warn("Payment verification produced no provider reference — nothing to apply", {
      failureReason: result.failureReason,
    });
    return;
  }

  const order = await prisma.order.findUnique({ where: { paymentReference: result.providerReference } });
  if (!order) {
    logger.warn("Payment callback did not match any known order", { providerReference: result.providerReference });
    return;
  }

  /* Webhooks/IPNs can be (and often are) delivered more than once —
     applying an already-applied result again must be a no-op. */
  if (order.paymentStatus === "PAID") {
    return;
  }

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: result.success ? "PAID" : "FAILED",
      /* Only auto-advance a still-pending order — never step on order
         fulfillment progress that may have moved on in the meantime. */
      ...(result.success && order.status === "PENDING" ? { status: "CONFIRMED" } : {}),
    },
  });
}

export async function handleStripeWebhook(
  rawBody: Buffer,
  headers: Record<string, string | string[] | undefined>
): Promise<void> {
  const strategy = getPaymentStrategy("STRIPE");
  const result = await strategy.verifyPayment(rawBody, headers);
  await applyPaymentResult(result);
}

export async function handleSslCommerzCallback(payload: Record<string, string>): Promise<void> {
  const strategy = getPaymentStrategy("SSLCOMMERZ");
  const result = await strategy.verifyPayment(payload);
  await applyPaymentResult(result);
}
