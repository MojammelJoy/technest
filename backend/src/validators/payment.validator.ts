import { z } from "zod";

export const initiatePaymentSchema = z.object({
  orderId: z.string().cuid("Invalid order id"),
});

export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;
