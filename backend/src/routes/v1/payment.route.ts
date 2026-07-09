import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import * as paymentController from "@controllers/payment.controller";
import { initiatePaymentSchema } from "@validators/payment.validator";

const router = Router();

router.post("/initiate", authenticate, validate({ body: initiatePaymentSchema }), paymentController.initiatePayment);

/* SSLCommerz's IPN arrives as a normal form-encoded POST, so it can go
   through the globally-mounted body parsers like any other route.
   Stripe's webhook cannot (it needs the raw, unparsed body to verify
   its signature) — that one is mounted directly in app.ts, before the
   global JSON parser runs, instead of here. */
router.post("/callback/sslcommerz", paymentController.sslCommerzCallback);

export default router;
