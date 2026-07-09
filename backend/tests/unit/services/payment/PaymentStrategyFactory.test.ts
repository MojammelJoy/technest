import { describe, it, expect } from "vitest";
import { getPaymentStrategy } from "@/services/payment/PaymentStrategyFactory";
import { CodStrategy } from "@/services/payment/CodStrategy";
import { StripeStrategy } from "@/services/payment/StripeStrategy";
import { SslCommerzStrategy } from "@/services/payment/SslCommerzStrategy";

describe("getPaymentStrategy", () => {
  it("returns a CodStrategy for COD", () => {
    expect(getPaymentStrategy("COD")).toBeInstanceOf(CodStrategy);
  });

  it("returns a StripeStrategy for STRIPE", () => {
    expect(getPaymentStrategy("STRIPE")).toBeInstanceOf(StripeStrategy);
  });

  it("returns a SslCommerzStrategy for SSLCOMMERZ", () => {
    expect(getPaymentStrategy("SSLCOMMERZ")).toBeInstanceOf(SslCommerzStrategy);
  });

  it("returns the same instance on repeated calls (one instance per strategy)", () => {
    expect(getPaymentStrategy("COD")).toBe(getPaymentStrategy("COD"));
  });
});
