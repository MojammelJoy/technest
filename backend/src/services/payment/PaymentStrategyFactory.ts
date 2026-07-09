import type { PaymentMethod } from "@prisma/client";
import type { PaymentStrategy } from "@/services/payment/PaymentStrategy";
import { CodStrategy } from "@/services/payment/CodStrategy";
import { StripeStrategy } from "@/services/payment/StripeStrategy";
import { SslCommerzStrategy } from "@/services/payment/SslCommerzStrategy";

/* One instance per strategy is enough — none of them hold per-request
   state, only (lazily-checked) provider configuration. Adding a fourth
   provider means adding one line here and one new file; nothing else
   in the payment module changes. */
const strategies: Record<PaymentMethod, PaymentStrategy> = {
  COD: new CodStrategy(),
  STRIPE: new StripeStrategy(),
  SSLCOMMERZ: new SslCommerzStrategy(),
};

export function getPaymentStrategy(method: PaymentMethod): PaymentStrategy {
  return strategies[method];
}
