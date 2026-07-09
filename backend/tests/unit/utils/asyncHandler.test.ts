import { describe, it, expect, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { asyncHandler } from "@utils/asyncHandler";

describe("asyncHandler", () => {
  it("calls through to the wrapped handler with req/res/next", async () => {
    const handler = vi.fn().mockResolvedValue(undefined);
    const wrapped = asyncHandler(handler);
    const req = {} as Request;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    wrapped(req, res, next);
    await new Promise(process.nextTick);

    expect(handler).toHaveBeenCalledWith(req, res, next);
    expect(next).not.toHaveBeenCalled();
  });

  it("forwards a rejected promise to next() instead of throwing", async () => {
    const error = new Error("boom");
    const handler = vi.fn().mockRejectedValue(error);
    const wrapped = asyncHandler(handler);
    const next = vi.fn() as NextFunction;

    wrapped({} as Request, {} as Response, next);
    await new Promise(process.nextTick);

    expect(next).toHaveBeenCalledWith(error);
  });
});
