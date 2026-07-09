import { env } from "@config/env";
import { logger } from "@config/logger";
import { BadRequestError, ServiceUnavailableError } from "@utils/AppError";
import type {
  PaymentStrategy,
  PaymentContext,
  InitiatePaymentResult,
  PaymentVerificationResult,
} from "@/services/payment/PaymentStrategy";

interface SslCommerzSessionResponse {
  status: string;
  GatewayPageURL?: string;
  failedreason?: string;
}

interface SslCommerzValidationResponse {
  status: string; // "VALID" | "VALIDATED" | "INVALID_TRANSACTION" | "FAILED" | ...
  tran_id?: string;
  amount?: string;
}

/* No official SSLCommerz Node SDK exists — this talks to their
   documented REST API directly (https://developer.sslcommerz.com/doc/v4/)
   using the platform's built-in fetch, rather than pulling in an
   unofficial/unmaintained wrapper package. */
export class SslCommerzStrategy implements PaymentStrategy {
  readonly providerName = "sslcommerz";

  private get baseUrl(): string {
    return env.SSLCOMMERZ_IS_SANDBOX ? "https://sandbox.sslcommerz.com" : "https://securepay.sslcommerz.com";
  }

  private assertConfigured(): { storeId: string; storePassword: string } {
    if (!env.SSLCOMMERZ_STORE_ID || !env.SSLCOMMERZ_STORE_PASSWORD) {
      throw new ServiceUnavailableError("SSLCommerz is not configured on this server");
    }
    return { storeId: env.SSLCOMMERZ_STORE_ID, storePassword: env.SSLCOMMERZ_STORE_PASSWORD };
  }

  async initiatePayment(context: PaymentContext): Promise<InitiatePaymentResult> {
    const { storeId, storePassword } = this.assertConfigured();

    /* Embeds the order id so verifyPayment can recover it even though
       SSLCommerz's own tran_id is otherwise opaque to the rest of the app. */
    const tranId = `TXN-${context.orderId}-${Date.now()}`;

    const body = new URLSearchParams({
      store_id: storeId,
      store_passwd: storePassword,
      total_amount: context.amount.toFixed(2),
      currency: context.currency.toUpperCase(),
      tran_id: tranId,
      success_url: `${context.successUrl}?orderId=${context.orderId}`,
      fail_url: `${context.cancelUrl}?orderId=${context.orderId}&status=failed`,
      cancel_url: `${context.cancelUrl}?orderId=${context.orderId}&status=cancelled`,
      ipn_url: context.ipnUrl,
      cus_name: context.customerName,
      cus_email: context.customerEmail,
      cus_phone: context.customerPhone,
      cus_add1: context.shippingAddress.address1,
      cus_city: context.shippingAddress.city,
      cus_country: context.shippingAddress.country,
      shipping_method: "NO",
      product_name: `Order ${context.orderNumber}`,
      product_category: "General",
      product_profile: "general",
      num_of_item: "1",
    });

    const response = await fetch(`${this.baseUrl}/gwprocess/v4/api.php`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    const data = (await response.json()) as SslCommerzSessionResponse;

    if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
      logger.warn("SSLCommerz session initiation failed", { reason: data.failedreason ?? data.status });
      throw new ServiceUnavailableError("Could not start the SSLCommerz payment session");
    }

    return { status: "requires_redirect", redirectUrl: data.GatewayPageURL, providerReference: tranId };
  }

  async verifyPayment(rawPayload: unknown): Promise<PaymentVerificationResult> {
    const { storeId, storePassword } = this.assertConfigured();

    /* The IPN body is untrusted input — anyone can POST to this URL
       claiming any status. The val_id it contains is only useful as a
       lookup key for SSLCommerz's own Validation API below, which is
       the actual source of truth. */
    const payload = rawPayload as Record<string, string> | undefined;
    const valId = payload?.val_id;
    const fallbackTranId = payload?.tran_id ?? "";

    if (!valId) {
      throw new BadRequestError("Missing val_id in SSLCommerz callback");
    }

    const query = new URLSearchParams({
      val_id: valId,
      store_id: storeId,
      store_passwd: storePassword,
      format: "json",
    });

    const response = await fetch(`${this.baseUrl}/validator/api/validationserverAPI.php?${query.toString()}`);
    const data = (await response.json()) as SslCommerzValidationResponse;

    const success = data.status === "VALID" || data.status === "VALIDATED";

    return {
      success,
      providerReference: data.tran_id ?? fallbackTranId,
      paidAmount: data.amount ? Number(data.amount) : undefined,
      failureReason: success ? undefined : data.status,
    };
  }
}
