import { describe, it, expect, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { authorize } from "@middleware/authorize";
import { ForbiddenError, UnauthorizedError } from "@utils/AppError";

function makeReq(user?: Request["user"]): Request {
  return { user } as Request;
}

describe("authorize", () => {
  it("calls next() when the user has one of the allowed roles", () => {
    const req = makeReq({ id: "u1", email: "a@example.com", role: "ADMIN" });
    const next = vi.fn() as NextFunction;

    authorize("ADMIN", "SUPERADMIN")(req, {} as Response, next);

    expect(next).toHaveBeenCalledWith();
  });

  it("throws ForbiddenError when the user's role is not allowed", () => {
    const req = makeReq({ id: "u1", email: "a@example.com", role: "CUSTOMER" });
    expect(() => authorize("ADMIN", "SUPERADMIN")(req, {} as Response, vi.fn())).toThrow(ForbiddenError);
  });

  it("throws UnauthorizedError when req.user is missing (authenticate didn't run first)", () => {
    const req = makeReq(undefined);
    expect(() => authorize("ADMIN")(req, {} as Response, vi.fn())).toThrow(UnauthorizedError);
  });
});
