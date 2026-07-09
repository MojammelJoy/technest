import { describe, it, expect } from "vitest";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { buildTestApp } from "../helpers/testApp";

const app = buildTestApp();

describe("GET /api/v1/health", () => {
  it("returns 200 with an ok status", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: { status: "ok" } });
  });
});

describe("GET /api/v1/health/ready", () => {
  it("returns 200 when the database is reachable", async () => {
    prismaMock.$queryRaw.mockResolvedValue([{ "?column?": 1 }]);
    const res = await request(app).get("/api/v1/health/ready");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: { status: "ok", database: "connected" } });
  });

  it("returns 500 when the database is unreachable", async () => {
    prismaMock.$queryRaw.mockRejectedValue(new Error("connection refused"));
    const res = await request(app).get("/api/v1/health/ready");
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
  });
});

describe("GET /unknown-route", () => {
  it("returns a consistent 404 envelope", async () => {
    const res = await request(app).get("/api/v1/this-does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
