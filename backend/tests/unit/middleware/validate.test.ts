import { describe, it, expect, vi } from "vitest";
import { z } from "zod";
import type { Request, Response, NextFunction } from "express";
import { validate } from "@middleware/validate";

describe("validate", () => {
  it("replaces req.body with the parsed (and defaulted/coerced) result", () => {
    const schema = z.object({ name: z.string(), age: z.coerce.number().default(18) });
    const req = { body: { name: "Ada" } } as unknown as Request;
    const next = vi.fn() as NextFunction;

    validate({ body: schema })(req, {} as Response, next);

    expect(req.body).toEqual({ name: "Ada", age: 18 });
    expect(next).toHaveBeenCalledWith();
  });

  it("validates query and params independently", () => {
    const req = {
      query: { page: "2" },
      params: { id: "abc" },
    } as unknown as Request;
    const next = vi.fn() as NextFunction;

    validate({
      query: z.object({ page: z.coerce.number() }),
      params: z.object({ id: z.string() }),
    })(req, {} as Response, next);

    expect(req.query).toEqual({ page: 2 });
    expect(req.params).toEqual({ id: "abc" });
    expect(next).toHaveBeenCalledWith();
  });

  it("calls next(error) with a ZodError instead of throwing when validation fails", () => {
    const schema = z.object({ name: z.string() });
    const req = { body: { name: 123 } } as unknown as Request;
    const next = vi.fn();

    validate({ body: schema })(req, {} as Response, next as unknown as NextFunction);

    expect(next).toHaveBeenCalledTimes(1);
    const errArg = next.mock.calls[0]![0];
    expect(errArg).toBeInstanceOf(z.ZodError);
  });

  it("skips any section that has no schema provided", () => {
    const req = { body: { untouched: true } } as unknown as Request;
    const next = vi.fn() as NextFunction;

    validate({})(req, {} as Response, next);

    expect(req.body).toEqual({ untouched: true });
    expect(next).toHaveBeenCalledWith();
  });
});
