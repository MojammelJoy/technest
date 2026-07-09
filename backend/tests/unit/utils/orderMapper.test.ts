import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { toOrderResponse } from "@utils/orderMapper";
import type { OrderWithItems } from "@/types/order.types";

function makeOrder(overrides: Partial<OrderWithItems> = {}): OrderWithItems {
  return {
    id: "order_1",
    orderNumber: "ORD-20260101-ABCDEF",
    userId: "user_1",
    items: [
      {
        id: "item_1",
        orderId: "order_1",
        productId: "product_1",
        variantId: null,
        productName: "Test Laptop",
        variantName: null,
        sku: "SKU-001",
        thumbnailUrl: "https://example.com/img.jpg",
        price: new Prisma.Decimal(100),
        quantity: 2,
      },
    ],
    subtotal: new Prisma.Decimal(200),
    discountAmount: new Prisma.Decimal(20),
    shippingAmount: new Prisma.Decimal(5.99),
    taxAmount: new Prisma.Decimal(16),
    codSurcharge: new Prisma.Decimal(0),
    total: new Prisma.Decimal(201.99),
    couponCode: "SAVE10",
    status: "PENDING",
    paymentMethod: "STRIPE",
    paymentStatus: "PENDING",
    paymentReference: null,
    shippingMethod: "standard",
    firstName: "Test",
    lastName: "User",
    email: "test@example.com",
    phone: "1234567890",
    country: "US",
    city: "City",
    area: "Area",
    postalCode: "12345",
    address: "123 Main St",
    notes: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

describe("toOrderResponse", () => {
  it("converts every Decimal field to a number", () => {
    const response = toOrderResponse(makeOrder());
    expect(response.subtotal).toBe(200);
    expect(response.discountAmount).toBe(20);
    expect(response.shippingAmount).toBe(5.99);
    expect(response.taxAmount).toBe(16);
    expect(response.total).toBe(201.99);
  });

  it("computes lineTotal per item as price * quantity", () => {
    const response = toOrderResponse(makeOrder());
    expect(response.items[0]!.lineTotal).toBe(200); // 100 * 2
    expect(response.items[0]!.price).toBe(100);
  });

  it("passes through shipping/status/payment fields unchanged", () => {
    const response = toOrderResponse(makeOrder({ status: "DELIVERED", paymentStatus: "PAID" }));
    expect(response.status).toBe("DELIVERED");
    expect(response.paymentStatus).toBe("PAID");
    expect(response.orderNumber).toBe("ORD-20260101-ABCDEF");
  });
});
