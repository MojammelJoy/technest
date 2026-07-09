/* The Strategy Pattern contract every payment provider implements.
   Nothing outside this file (the orchestrating payment.service.ts, the
   controller, the factory) ever branches on "which provider is this" —
   they only ever call these two methods, so a new provider is added by
   writing one new file, never by editing an existing one. */

export interface PaymentContext {
  orderId: string;
  orderNumber: string;
  /** Total amount to charge, in the major currency unit (e.g. 49.99, not cents). */
  amount: number;
  /** ISO 4217 currency code, lowercase (e.g. "usd", "bdt"). */
  currency: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  /** Required by SSLCommerz's session API; harmless for strategies that don't need it. */
  shippingAddress: {
    address1: string;
    city: string;
    country: string;
  };
  /** Frontend URLs to send the customer's browser back to after paying/cancelling. */
  successUrl: string;
  cancelUrl: string;
  /** This backend's own URL for server-to-server callbacks (SSLCommerz IPN). */
  ipnUrl: string;
}

export type InitiatePaymentResult =
  | {
      /** Customer must be redirected to the provider's hosted checkout page. */
      status: "requires_redirect";
      redirectUrl: string;
      providerReference: string;
    }
  | {
      /** No redirect needed — payment is already resolved (e.g. Cash on Delivery). */
      status: "completed";
      providerReference?: string;
    };

export interface PaymentVerificationResult {
  success: boolean;
  providerReference: string;
  paidAmount?: number;
  failureReason?: string;
}

export interface PaymentStrategy {
  readonly providerName: string;

  /** Starts the payment flow for an order. */
  initiatePayment(context: PaymentContext): Promise<InitiatePaymentResult>;

  /**
   * Verifies an incoming webhook/callback/IPN payload from the provider
   * and reports whether the payment actually succeeded. Each strategy
   * owns its own authenticity check (signature, server-to-server
   * validation call, etc.) — the caller must not trust the payload
   * until this returns `success: true`.
   */
  verifyPayment(rawPayload: unknown, headers?: Record<string, string | string[] | undefined>): Promise<PaymentVerificationResult>;
}
