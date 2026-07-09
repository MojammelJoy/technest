import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as paymentService from "@services/payment.service";
import type { InitiatePaymentInput } from "@validators/payment.validator";

export const initiatePayment = asyncHandler(async (req: Request, res: Response) => {
  const { orderId } = req.body as InitiatePaymentInput;
  const result = await paymentService.initiatePayment(req.user!.id, orderId);
  sendSuccess(res, result);
});

/* Called by Stripe's servers, not a logged-in client — req.body here is
   the raw request Buffer (see app.ts's route wiring), not parsed JSON.
   Authenticity is established inside handleStripeWebhook by verifying
   the Stripe-Signature header, not by auth middleware. */
export const stripeWebhook = asyncHandler(async (req: Request, res: Response) => {
  await paymentService.handleStripeWebhook(req.body as Buffer, req.headers);
  sendSuccess(res, { received: true });
});

/* Called by SSLCommerz's servers as a form-encoded POST (IPN). The
   val_id it contains is only trusted after being re-checked against
   SSLCommerz's own Validation API inside handleSslCommerzCallback. */
export const sslCommerzCallback = asyncHandler(async (req: Request, res: Response) => {
  await paymentService.handleSslCommerzCallback(req.body as Record<string, string>);
  sendSuccess(res, { received: true });
});
