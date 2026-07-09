import { describe, it, expect, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { authenticate } from "@middleware/authenticate";
import { signAccessToken } from "@services/jwt.service";
import { UnauthorizedError } from "@utils/AppError";

function makeReq(overrides: Partial<Request> = {}): Request {
  return { headers: {}, signedCookies: {}, ...overrides } as Request;
}

describe("authenticate", () => {
  it("populates req.user from a valid Bearer token", () => {
    const token = signAccessToken({ sub: "user_1", email: "a@example.com", role: "CUSTOMER" });
    const req = makeReq({ headers: { authorization: `Bearer ${token}` } });
    const next = vi.fn() as NextFunction;

    authenticate(req, {} as Response, next);

    expect(req.user).toEqual({ id: "user_1", email: "a@example.com", role: "CUSTOMER" });
    expect(next).toHaveBeenCalledWith();
  });

  it("falls back to the signed cookie when there is no Authorization header", () => {
    const token = signAccessToken({ sub: "user_2", email: "b@example.com", role: "ADMIN" });
    const req = makeReq({ signedCookies: { accessToken: token } });
    const next = vi.fn() as NextFunction;

    authenticate(req, {} as Response, next);

    expect(req.user?.id).toBe("user_2");
    expect(next).toHaveBeenCalledWith();
  });

  it("throws UnauthorizedError when no token is present anywhere", () => {
    const req = makeReq();
    expect(() => authenticate(req, {} as Response, vi.fn())).toThrow(UnauthorizedError);
  });

  it("throws when the Authorization header does not use the Bearer scheme", () => {
    const req = makeReq({ headers: { authorization: "Basic abc123" } });
    expect(() => authenticate(req, {} as Response, vi.fn())).toThrow(UnauthorizedError);
  });

  it("propagates jwt's own error for a malformed token", () => {
    const req = makeReq({ headers: { authorization: "Bearer not-a-real-jwt" } });
    expect(() => authenticate(req, {} as Response, vi.fn())).toThrow();
  });
});
