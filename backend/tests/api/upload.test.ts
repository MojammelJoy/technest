import { describe, it, expect } from "vitest";
import request from "supertest";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();

describe("POST /api/v1/uploads/avatar", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).post("/api/v1/uploads/avatar");
    expect(res.status).toBe(401);
  });

  it("rejects a non-image file type", async () => {
    const res = await request(app)
      .post("/api/v1/uploads/avatar")
      .set("Authorization", authHeader())
      .attach("avatar", Buffer.from("plain text content"), { filename: "file.txt", contentType: "text/plain" });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/Unsupported file type/);
  });

  it("returns 400 when no file is attached", async () => {
    const res = await request(app).post("/api/v1/uploads/avatar").set("Authorization", authHeader());
    expect(res.status).toBe(400);
  });
});

describe("POST /api/v1/uploads/products/images", () => {
  it("returns 403 for a non-admin", async () => {
    const res = await request(app)
      .post("/api/v1/uploads/products/images")
      .set("Authorization", authHeader({ role: "CUSTOMER" }))
      .attach("images", Buffer.from("fake-png-bytes"), { filename: "a.png", contentType: "image/png" });
    expect(res.status).toBe(403);
  });

  it("returns 503 when Cloudinary is not configured (reaches the service layer)", async () => {
    const res = await request(app)
      .post("/api/v1/uploads/products/images")
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .attach("images", Buffer.from("fake-png-bytes"), { filename: "a.png", contentType: "image/png" });
    expect(res.status).toBe(503);
  });

  it("rejects a file over the 5MB size limit", async () => {
    const bigBuffer = Buffer.alloc(6 * 1024 * 1024, 0);
    const res = await request(app)
      .post("/api/v1/uploads/products/images")
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .attach("images", bigBuffer, { filename: "big.png", contentType: "image/png" });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/too large/i);
  });
});
