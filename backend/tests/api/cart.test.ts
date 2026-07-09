import { describe, it, expect } from "vitest";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();

function makeCart(overrides = {}) {
  return { id: "cart_1", userId: "user_1", couponCode: null, items: [], createdAt: new Date(), updatedAt: new Date(), ...overrides };
}

describe("GET /api/v1/cart", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).get("/api/v1/cart");
    expect(res.status).toBe(401);
  });

  it("returns the current user's cart", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart() as never);
    const res = await request(app).get("/api/v1/cart").set("Authorization", authHeader());
    expect(res.status).toBe(200);
    expect(res.body.data.cart.id).toBe("cart_1");
  });
});

describe("POST /api/v1/cart/items", () => {
  it("rejects an invalid body with 422", async () => {
    const res = await request(app)
      .post("/api/v1/cart/items")
      .set("Authorization", authHeader())
      .send({ productId: "not-a-cuid" });
    expect(res.status).toBe(422);
  });

  it("returns 404 for an unknown product", async () => {
    prismaMock.product.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .post("/api/v1/cart/items")
      .set("Authorization", authHeader())
      .send({ productId: "clh3x8f9q0000qzrmn831i7hb", quantity: 1 });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/v1/cart", () => {
  it("clears the cart", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart() as never);
    prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 0 });

    const res = await request(app).delete("/api/v1/cart").set("Authorization", authHeader());
    expect(res.status).toBe(200);
  });
});

describe("POST /api/v1/cart/coupon", () => {
  it("returns 400 for an invalid coupon code", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart() as never);
    prismaMock.coupon.findUnique.mockResolvedValue(null);

    const res = await request(app).post("/api/v1/cart/coupon").set("Authorization", authHeader()).send({ code: "BADCODE" });
    expect(res.status).toBe(400);
  });
});
