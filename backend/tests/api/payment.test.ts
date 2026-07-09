import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();
const cuid = "clh3x8f9q0000qzrmn831i7hb";

function makeOrder(overrides = {}) {
  return {
    id: cuid,
    orderNumber: "ORD-1",
    userId: "user_1",
    total: new Prisma.Decimal(100),
    email: "a@example.com",
    firstName: "Test",
    lastName: "User",
    phone: "123",
    address: "1 Main St",
    city: "City",
    country: "US",
    paymentMethod: "COD",
    paymentStatus: "PENDING",
    status: "PENDING",
    paymentReference: null,
    ...overrides,
  };
}

describe("POST /api/v1/payments/initiate", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).post("/api/v1/payments/initiate").send({ orderId: cuid });
    expect(res.status).toBe(401);
  });

  it("returns 422 for an invalid orderId", async () => {
    const res = await request(app)
      .post("/api/v1/payments/initiate")
      .set("Authorization", authHeader())
      .send({ orderId: "not-a-cuid" });
    expect(res.status).toBe(422);
  });

  it("returns 404 for an unknown order", async () => {
    prismaMock.order.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .post("/api/v1/payments/initiate")
      .set("Authorization", authHeader())
      .send({ orderId: cuid });
    expect(res.status).toBe(404);
  });

  it("completes immediately for a COD order", async () => {
    prismaMock.order.findUnique.mockResolvedValue(makeOrder({ userId: "user_1" }) as never);
    prismaMock.order.update.mockResolvedValue({} as never);

    const res = await request(app)
      .post("/api/v1/payments/initiate")
      .set("Authorization", authHeader({ sub: "user_1" }))
      .send({ orderId: cuid });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("completed");
  });
});

describe("POST /api/v1/payments/webhook/stripe", () => {
  it("returns 503 when Stripe is not configured (reaches the raw-body route before failing)", async () => {
    const res = await request(app)
      .post("/api/v1/payments/webhook/stripe")
      .set("Content-Type", "application/json")
      .send(JSON.stringify({ type: "checkout.session.completed" }));
    expect(res.status).toBe(503);
  });
});

describe("POST /api/v1/payments/callback/sslcommerz", () => {
  it("returns 503 when SSLCommerz is not configured", async () => {
    const res = await request(app)
      .post("/api/v1/payments/callback/sslcommerz")
      .type("form")
      .send({ val_id: "v1" });
    expect(res.status).toBe(503);
  });
});
