import { describe, it, expect } from "vitest";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { makeUser } from "../helpers/fixtures";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();

const validRegisterBody = {
  email: "newuser@example.com",
  password: "password123",
  firstName: "New",
  lastName: "User",
};

describe("POST /api/v1/auth/register", () => {
  it("rejects an invalid payload with 422", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({ email: "not-an-email" });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it("registers a new user and sets auth cookies", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue(makeUser({ email: validRegisterBody.email }));
    prismaMock.refreshToken.create.mockResolvedValue({} as never);

    const res = await request(app).post("/api/v1/auth/register").send(validRegisterBody);

    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe(validRegisterBody.email);
    expect(res.body.data.user).not.toHaveProperty("passwordHash");
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("returns 409 when the email is already registered", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser());
    const res = await request(app).post("/api/v1/auth/register").send(validRegisterBody);
    expect(res.status).toBe(409);
  });
});

describe("POST /api/v1/auth/login", () => {
  it("rejects an empty password with 422", async () => {
    const res = await request(app).post("/api/v1/auth/login").send({ email: "a@example.com", password: "" });
    expect(res.status).toBe(422);
  });

  it("returns 401 for an unknown email", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    const res = await request(app).post("/api/v1/auth/login").send({ email: "nobody@example.com", password: "x" });
    expect(res.status).toBe(401);
  });
});

describe("GET /api/v1/auth/me", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).get("/api/v1/auth/me");
    expect(res.status).toBe(401);
  });

  it("returns the current user for a valid token", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: "user_1" }));
    const res = await request(app).get("/api/v1/auth/me").set("Authorization", authHeader({ sub: "user_1" }));
    expect(res.status).toBe(200);
    expect(res.body.data.user.id).toBe("user_1");
  });
});

describe("POST /api/v1/auth/logout", () => {
  it("clears cookies and returns 200 even with no session", async () => {
    const res = await request(app).post("/api/v1/auth/logout");
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]).toBeDefined();
  });
});

describe("POST /api/v1/auth/refresh", () => {
  it("returns 401 with no refresh token cookie", async () => {
    const res = await request(app).post("/api/v1/auth/refresh");
    expect(res.status).toBe(401);
  });
});

describe("POST /api/v1/auth/forgot-password", () => {
  it("rejects an invalid email with 422", async () => {
    const res = await request(app).post("/api/v1/auth/forgot-password").send({ email: "not-an-email" });
    expect(res.status).toBe(422);
  });

  it("always returns 200 regardless of whether the email exists", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    const res = await request(app).post("/api/v1/auth/forgot-password").send({ email: "nobody@example.com" });
    expect(res.status).toBe(200);
  });
});

describe("POST /api/v1/auth/reset-password", () => {
  it("returns 400 for an invalid/expired token", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .post("/api/v1/auth/reset-password")
      .send({ token: "bad-token", newPassword: "newpassword123" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/v1/auth/verify-email", () => {
  it("returns 400 for an invalid/expired token", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    const res = await request(app).post("/api/v1/auth/verify-email").send({ token: "bad-token" });
    expect(res.status).toBe(400);
  });
});
