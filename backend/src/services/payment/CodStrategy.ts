import type {
  PaymentStrategy,
  PaymentContext,
  InitiatePaymentResult,
  PaymentVerificationResult,
} from "@/services/payment/PaymentStrategy";

/* Cash on Delivery — there's no gateway to redirect to and no callback
   to ever receive; the customer pays in person on delivery. Placing
   the order IS the entire "payment flow" from this strategy's point of
   view — paymentStatus stays PENDING until an admin/courier marks it
   PAID on delivery (via the existing order-status update, not this). */
export class CodStrategy implements PaymentStrategy {
  readonly providerName = "cod";

  async initiatePayment(context: PaymentContext): Promise<InitiatePaymentResult> {
    return Promise.resolve({
      status: "completed",
      providerReference: `COD-${context.orderNumber}`,
    });
  }

  async verifyPayment(): Promise<PaymentVerificationResult> {
    /* No external party ever calls back for COD — nothing should reach
       this in practice, but it's implemented so the interface is total
       rather than partial. */
    return Promise.resolve({ success: false, providerReference: "", failureReason: "COD has no external verification step" });
  }
}
