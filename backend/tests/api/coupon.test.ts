import { describe, it, expect } from "vitest";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { makeCoupon } from "../helpers/fixtures";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();
const cuid = "clh3x8f9q0000qzrmn831i7hb";

describe("GET /api/v1/coupons", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).get("/api/v1/coupons");
    expect(res.status).toBe(401);
  });

  it("returns 403 for a non-admin", async () => {
    const res = await request(app).get("/api/v1/coupons").set("Authorization", authHeader({ role: "CUSTOMER" }));
    expect(res.status).toBe(403);
  });

  it("lists coupons for an admin", async () => {
    prismaMock.coupon.findMany.mockResolvedValue([makeCoupon()]);
    const res = await request(app).get("/api/v1/coupons").set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(200);
    expect(res.body.data.coupons).toHaveLength(1);
  });
});

describe("POST /api/v1/coupons", () => {
  it("returns 422 for an invalid payload (percentage over 100)", async () => {
    const res = await request(app)
      .post("/api/v1/coupons")
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .send({ code: "BIG", type: "PERCENTAGE", value: 150, description: "too much" });
    expect(res.status).toBe(422);
  });

  it("returns 409 when the code is already taken", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon());
    const res = await request(app)
      .post("/api/v1/coupons")
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .send({ code: "SAVE10", type: "PERCENTAGE", value: 10, description: "10% off" });
    expect(res.status).toBe(409);
  });
});

describe("GET /api/v1/coupons/:id", () => {
  it("returns 404 for an unknown coupon", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(null);
    const res = await request(app).get(`/api/v1/coupons/${cuid}`).set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/v1/coupons/:id", () => {
  it("deletes an existing coupon", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon());
    prismaMock.coupon.delete.mockResolvedValue({} as never);

    const res = await request(app)
      .delete(`/api/v1/coupons/${cuid}`)
      .set("Authorization", authHeader({ role: "SUPERADMIN" }));
    expect(res.status).toBe(200);
  });
});
