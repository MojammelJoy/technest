import { describe, it, expect } from "vitest";
import { createOrderSchema, orderQuerySchema, adminOrderQuerySchema, updateOrderStatusSchema } from "@validators/order.validator";

const validOrder = {
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  phone: "1234567890",
  country: "US",
  city: "Springfield",
  area: "Downtown",
  postalCode: "12345",
  address: "123 Main Street",
  shippingMethod: "standard",
  paymentMethod: "COD",
};

describe("createOrderSchema", () => {
  it("accepts a fully valid order payload", () => {
    expect(createOrderSchema.safeParse(validOrder).success).toBe(true);
  });

  it("rejects an invalid shippingMethod", () => {
    expect(createOrderSchema.safeParse({ ...validOrder, shippingMethod: "teleport" }).success).toBe(false);
  });

  it("rejects an invalid paymentMethod", () => {
    expect(createOrderSchema.safeParse({ ...validOrder, paymentMethod: "CRYPTO" }).success).toBe(false);
  });

  it("rejects a short address", () => {
    expect(createOrderSchema.safeParse({ ...validOrder, address: "1 St" }).success).toBe(false);
  });

  it("lowercases the email", () => {
    const result = createOrderSchema.parse({ ...validOrder, email: "Test@EXAMPLE.com" });
    expect(result.email).toBe("test@example.com");
  });

  it("allows notes to be omitted", () => {
    expect(createOrderSchema.safeParse(validOrder).success).toBe(true);
  });
});

describe("orderQuerySchema", () => {
  it("accepts an empty query with pagination defaults", () => {
    const result = orderQuerySchema.parse({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
  });

  it("accepts a valid status filter", () => {
    expect(orderQuerySchema.safeParse({ status: "DELIVERED" }).success).toBe(true);
  });

  it("rejects an invalid status", () => {
    expect(orderQuerySchema.safeParse({ status: "LOST_IN_MAIL" }).success).toBe(false);
  });

  it("accepts a paymentStatus filter and coerces date filters", () => {
    const result = orderQuerySchema.parse({ paymentStatus: "PAID", dateFrom: "2026-01-01" });
    expect(result.paymentStatus).toBe("PAID");
    expect(result.dateFrom).toBeInstanceOf(Date);
  });
});

describe("adminOrderQuerySchema", () => {
  it("accepts every field orderQuerySchema does, plus a free-text search", () => {
    expect(adminOrderQuerySchema.safeParse({ status: "PENDING", q: "jane@example.com" }).success).toBe(true);
  });
});

describe("updateOrderStatusSchema", () => {
  it("accepts every valid order status", () => {
    for (const status of ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]) {
      expect(updateOrderStatusSchema.safeParse({ status }).success).toBe(true);
    }
  });

  it("rejects an invalid status", () => {
    expect(updateOrderStatusSchema.safeParse({ status: "LOST" }).success).toBe(false);
  });
});
