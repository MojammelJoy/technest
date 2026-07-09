import { describe, it, expect, vi, afterEach } from "vitest";
import { Prisma } from "@prisma/client";
import { z, ZodError } from "zod";
import jwt from "jsonwebtoken";
import { MulterError } from "multer";
import type { Request, Response, NextFunction } from "express";
import { errorHandler } from "@middleware/errorHandler";
import { env } from "@config/env";
import { BadRequestError, NotFoundError } from "@utils/AppError";

function makeRes(): Response {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

const req = { method: "GET", originalUrl: "/api/v1/things" } as Request;
const next = vi.fn() as NextFunction;

afterEach(() => {
  env.isProd = false;
});

describe("errorHandler", () => {
  it("maps an AppError to its own statusCode/message/details", () => {
    const res = makeRes();
    errorHandler(new BadRequestError("Bad input", { field: "x" }), req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: "Bad input", details: { field: "x" } },
    });
  });

  it("maps a ZodError to a 422 with flattened field errors", () => {
    const res = makeRes();
    const zodError = z.object({ name: z.string() }).safeParse({ name: 5 }).error as ZodError;
    errorHandler(zodError, req, res, next);
    expect(res.status).toHaveBeenCalledWith(422);
    const body = (res.json as ReturnType<typeof vi.fn>).mock.calls[0]![0]!;
    expect(body.success).toBe(false);
    expect(body.error.message).toBe("Validation failed");
    expect(body.error.details).toHaveProperty("name");
  });

  it("maps Prisma P2002 to a 409 naming the conflicting field", () => {
    const res = makeRes();
    const err = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
      code: "P2002",
      clientVersion: "6.19.3",
      meta: { target: ["email"] },
    });
    errorHandler(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: "A record with this email already exists" },
    });
  });

  it("maps Prisma P2025 to a 404", () => {
    const res = makeRes();
    const err = new Prisma.PrismaClientKnownRequestError("Not found", { code: "P2025", clientVersion: "6.19.3" });
    errorHandler(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("maps Prisma P2003 to a 400 invalid-reference message", () => {
    const res = makeRes();
    const err = new Prisma.PrismaClientKnownRequestError("FK violation", { code: "P2003", clientVersion: "6.19.3" });
    errorHandler(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: "Invalid reference to a related resource" },
    });
  });

  it("maps an unrecognized Prisma error code to a generic 400", () => {
    const res = makeRes();
    const err = new Prisma.PrismaClientKnownRequestError("Weird", { code: "P9999", clientVersion: "6.19.3" });
    errorHandler(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: { message: "Database request error" } });
  });

  it("maps a JWT TokenExpiredError to a 401", () => {
    const res = makeRes();
    errorHandler(new jwt.TokenExpiredError("jwt expired", new Date()), req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: { message: "Token has expired" } });
  });

  it("maps a generic JsonWebTokenError to a 401", () => {
    const res = makeRes();
    errorHandler(new jwt.JsonWebTokenError("invalid signature"), req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: { message: "Invalid token" } });
  });

  it("maps a MulterError file-size violation to a friendly 400 message", () => {
    const res = makeRes();
    errorHandler(new MulterError("LIMIT_FILE_SIZE"), req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    const body = (res.json as ReturnType<typeof vi.fn>).mock.calls[0]![0]!;
    expect(body.error.message).toMatch(/too large/i);
  });

  it("falls back to a generic message for a MulterError code with no mapped message", () => {
    const res = makeRes();
    errorHandler(new MulterError("LIMIT_FIELD_COUNT"), req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: { message: "File upload error" } });
  });

  it("maps a totally unrecognized error to a 500", () => {
    const res = makeRes();
    errorHandler(new Error("mystery failure"), req, res, next);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  it("hides internal error details in production but keeps operational messages", () => {
    env.isProd = true;
    const res = makeRes();

    errorHandler(new Error("leaky stack trace details"), req, res, next);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: "Something went wrong. Please try again later." },
    });

    const res2 = makeRes();
    errorHandler(new NotFoundError("Order not found"), req, res2, next);
    expect(res2.json).toHaveBeenCalledWith({ success: false, error: { message: "Order not found" } });
  });
});
