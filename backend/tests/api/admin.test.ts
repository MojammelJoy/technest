import { describe, it, expect, vi } from "vitest";
import { Prisma } from "@prisma/client";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { makeUser } from "../helpers/fixtures";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();
const cuid = "clh3x8f9q0000qzrmn831i7hb";

function mockDashboardQueries(): void {
  prismaMock.order.aggregate.mockResolvedValue({ _sum: { total: new Prisma.Decimal(0) } } as never);
  prismaMock.order.count.mockResolvedValue(0);
  prismaMock.user.count.mockResolvedValue(0);
  prismaMock.product.count.mockResolvedValue(0);
  prismaMock.order.findMany.mockResolvedValue([]);
}

describe("GET /api/v1/admin/dashboard", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).get("/api/v1/admin/dashboard");
    expect(res.status).toBe(401);
  });

  it("returns 403 for a non-admin", async () => {
    const res = await request(app).get("/api/v1/admin/dashboard").set("Authorization", authHeader({ role: "CUSTOMER" }));
    expect(res.status).toBe(403);
  });

  it("returns dashboard stats for an admin", async () => {
    mockDashboardQueries();
    const res = await request(app).get("/api/v1/admin/dashboard").set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(200);
    expect(res.body.data.stats).toHaveProperty("totalRevenue");
  });
});

describe("GET /api/v1/admin/analytics/sales", () => {
  it("returns 422 for an invalid period", async () => {
    const res = await request(app)
      .get("/api/v1/admin/analytics/sales?period=1y")
      .set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(422);
  });

  it("returns sales analytics for a valid period", async () => {
    prismaMock.order.findMany.mockResolvedValue([]);
    const res = await request(app)
      .get("/api/v1/admin/analytics/sales?period=7d")
      .set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(200);
    expect(res.body.data.sales).toBeInstanceOf(Array);
  });
});

describe("GET /api/v1/admin/analytics/revenue", () => {
  it("returns revenue analytics for a valid period", async () => {
    prismaMock.orderItem.findMany.mockResolvedValue([]);
    vi.mocked(prismaMock.order.groupBy).mockResolvedValue([] as never);

    const res = await request(app)
      .get("/api/v1/admin/analytics/revenue?period=30d")
      .set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(200);
    expect(res.body.data.revenue).toHaveProperty("topProducts");
  });
});

describe("GET /api/v1/admin/customers", () => {
  it("lists customers for an admin", async () => {
    prismaMock.user.findMany.mockResolvedValue([makeUser()]);
    prismaMock.user.count.mockResolvedValue(1);

    const res = await request(app).get("/api/v1/admin/customers").set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(200);
    expect(res.body.data.customers).toHaveLength(1);
    expect(res.body.data.customers[0]).not.toHaveProperty("passwordHash");
  });
});

describe("GET /api/v1/admin/customers/:id", () => {
  it("returns 404 for an unknown customer", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .get(`/api/v1/admin/customers/${cuid}`)
      .set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/v1/admin/customers/:id/role", () => {
  it("returns 403 for an ADMIN (SUPERADMIN-only action)", async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/customers/${cuid}/role`)
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .send({ role: "ADMIN" });
    expect(res.status).toBe(403);
  });

  it("succeeds for a SUPERADMIN", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: cuid }));
    prismaMock.user.update.mockResolvedValue(makeUser({ id: cuid, role: "ADMIN" }));

    const res = await request(app)
      .patch(`/api/v1/admin/customers/${cuid}/role`)
      .set("Authorization", authHeader({ role: "SUPERADMIN" }))
      .send({ role: "ADMIN" });

    expect(res.status).toBe(200);
    expect(res.body.data.customer.role).toBe("ADMIN");
  });
});
