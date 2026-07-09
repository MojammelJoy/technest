import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();

const cuid = "clh3x8f9q0000qzrmn831i7hb";

function fullOrder(overrides = {}) {
  return {
    id: "order_1",
    orderNumber: "ORD-1",
    userId: "user_1",
    items: [],
    subtotal: new Prisma.Decimal(0),
    discountAmount: new Prisma.Decimal(0),
    shippingAmount: new Prisma.Decimal(0),
    taxAmount: new Prisma.Decimal(0),
    codSurcharge: new Prisma.Decimal(0),
    total: new Prisma.Decimal(0),
    couponCode: null,
    status: "PENDING",
    paymentMethod: "COD",
    paymentStatus: "PENDING",
    paymentReference: null,
    shippingMethod: "standard",
    firstName: "Test",
    lastName: "User",
    email: "test@example.com",
    phone: "123",
    country: "US",
    city: "City",
    area: "Area",
    postalCode: "12345",
    address: "1 Main St",
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe("POST /api/v1/orders", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).post("/api/v1/orders").send({});
    expect(res.status).toBe(401);
  });

  it("returns 422 for an invalid payload", async () => {
    const res = await request(app).post("/api/v1/orders").set("Authorization", authHeader()).send({});
    expect(res.status).toBe(422);
  });

  it("returns 400 when the cart is empty", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .post("/api/v1/orders")
      .set("Authorization", authHeader())
      .send({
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
      });
    expect(res.status).toBe(400);
  });
});

describe("GET /api/v1/orders", () => {
  it("returns the authenticated user's order history", async () => {
    prismaMock.order.findMany.mockResolvedValue([fullOrder()] as never);
    prismaMock.order.count.mockResolvedValue(1);

    const res = await request(app).get("/api/v1/orders").set("Authorization", authHeader());
    expect(res.status).toBe(200);
    expect(res.body.data.orders).toHaveLength(1);
  });
});

describe("GET /api/v1/orders/admin", () => {
  it("returns 403 for a non-admin", async () => {
    const res = await request(app).get("/api/v1/orders/admin").set("Authorization", authHeader({ role: "CUSTOMER" }));
    expect(res.status).toBe(403);
  });

  it("returns all orders for an admin", async () => {
    prismaMock.order.findMany.mockResolvedValue([fullOrder()] as never);
    prismaMock.order.count.mockResolvedValue(1);

    const res = await request(app).get("/api/v1/orders/admin").set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(200);
  });
});

describe("GET /api/v1/orders/:id", () => {
  it("returns 404 for an unknown order", async () => {
    prismaMock.order.findUnique.mockResolvedValue(null);
    const res = await request(app).get(`/api/v1/orders/${cuid}`).set("Authorization", authHeader());
    expect(res.status).toBe(404);
  });

  it("returns 403 when a non-admin requests someone else's order", async () => {
    prismaMock.order.findUnique.mockResolvedValue(fullOrder({ userId: "someone_else" }) as never);
    const res = await request(app)
      .get(`/api/v1/orders/${cuid}`)
      .set("Authorization", authHeader({ sub: "user_1", role: "CUSTOMER" }));
    expect(res.status).toBe(403);
  });
});

describe("PATCH /api/v1/orders/:id/status", () => {
  it("returns 403 for a non-admin", async () => {
    const res = await request(app)
      .patch(`/api/v1/orders/${cuid}/status`)
      .set("Authorization", authHeader({ role: "CUSTOMER" }))
      .send({ status: "SHIPPED" });
    expect(res.status).toBe(403);
  });

  it("returns 422 for an invalid status", async () => {
    const res = await request(app)
      .patch(`/api/v1/orders/${cuid}/status`)
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .send({ status: "LOST" });
    expect(res.status).toBe(422);
  });

  it("updates the status for a valid admin request", async () => {
    prismaMock.order.findUnique.mockResolvedValue(fullOrder() as never);
    prismaMock.notification.create.mockResolvedValue({} as never);
    prismaMock.order.update.mockResolvedValue(fullOrder({ status: "SHIPPED" }) as never);

    const res = await request(app)
      .patch(`/api/v1/orders/${cuid}/status`)
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .send({ status: "SHIPPED" });

    expect(res.status).toBe(200);
    expect(res.body.data.order.status).toBe("SHIPPED");
  });
});
