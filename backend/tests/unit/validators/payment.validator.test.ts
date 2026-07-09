import { describe, it, expect } from "vitest";
import { initiatePaymentSchema } from "@validators/payment.validator";

describe("initiatePaymentSchema", () => {
  it("accepts a valid cuid orderId", () => {
    expect(initiatePaymentSchema.safeParse({ orderId: "clh3x8f9q0000qzrmn831i7hb" }).success).toBe(true);
  });

  it("rejects a non-cuid orderId", () => {
    expect(initiatePaymentSchema.safeParse({ orderId: "123" }).success).toBe(false);
  });

  it("requires orderId", () => {
    expect(initiatePaymentSchema.safeParse({}).success).toBe(false);
  });
});
