import Stripe from "stripe";
import { env } from "@config/env";
import { logger } from "@config/logger";
import { BadRequestError, ServiceUnavailableError } from "@utils/AppError";
import type {
  PaymentStrategy,
  PaymentContext,
  InitiatePaymentResult,
  PaymentVerificationResult,
} from "@/services/payment/PaymentStrategy";

export class StripeStrategy implements PaymentStrategy {
  readonly providerName = "stripe";

  private getClient(): Stripe {
    if (!env.STRIPE_SECRET_KEY) {
      throw new ServiceUnavailableError("Stripe is not configured on this server");
    }
    return new Stripe(env.STRIPE_SECRET_KEY);
  }

  async initiatePayment(context: PaymentContext): Promise<InitiatePaymentResult> {
    const stripe = this.getClient();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: context.customerEmail,
      client_reference_id: context.orderId,
      line_items: [
        {
          price_data: {
            currency: context.currency,
            /* Stripe wants the smallest currency unit (cents), not the
               major unit the rest of the app works in. */
            unit_amount: Math.round(context.amount * 100),
            product_data: { name: `TechNest order ${context.orderNumber}` },
          },
          quantity: 1,
        },
      ],
      success_url: `${context.successUrl}?orderId=${context.orderId}`,
      cancel_url: `${context.cancelUrl}?orderId=${context.orderId}`,
      metadata: { orderId: context.orderId, orderNumber: context.orderNumber },
    });

    if (!session.url) {
      throw new ServiceUnavailableError("Stripe did not return a checkout URL");
    }

    return { status: "requires_redirect", redirectUrl: session.url, providerReference: session.id };
  }

  async verifyPayment(
    rawPayload: unknown,
    headers?: Record<string, string | string[] | undefined>
  ): Promise<PaymentVerificationResult> {
    const stripe = this.getClient();
    if (!env.STRIPE_WEBHOOK_SECRET) {
      throw new ServiceUnavailableError("Stripe webhook secret is not configured on this server");
    }

    const signature = headers?.["stripe-signature"];
    if (!signature || typeof signature !== "string") {
      throw new BadRequestError("Missing Stripe signature header");
    }

    /* Signature verification requires the exact raw request bytes — a
       parsed-then-restringified body will not match. The route wiring
       in app.ts is responsible for handing this strategy the raw
       Buffer instead of the globally-parsed JSON body. */
    if (!Buffer.isBuffer(rawPayload)) {
      throw new BadRequestError("Stripe webhook payload must be the raw request body");
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawPayload, signature, env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      logger.warn("Stripe webhook signature verification failed", { error: err });
      throw new BadRequestError("Invalid Stripe webhook signature");
    }

    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object as Stripe.Checkout.Session;
      return {
        success: session.payment_status === "paid",
        providerReference: session.id,
        paidAmount: session.amount_total ? session.amount_total / 100 : undefined,
      };
    }

    if (event.type === "checkout.session.async_payment_failed" || event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      return { success: false, providerReference: session.id, failureReason: event.type };
    }

    /* Every other event type (there are dozens — payouts, disputes,
       etc.) is outside this endpoint's concern. Acknowledge it as a
       no-op rather than erroring, since Stripe retries on non-2xx. */
    return { success: false, providerReference: "", failureReason: `Unhandled event type: ${event.type}` };
  }
}
