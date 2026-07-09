import { describe, it, expect } from "vitest";
import { idParamSchema, slugParamSchema, paginationQuerySchema } from "@validators/common.validator";

describe("idParamSchema", () => {
  it("accepts a valid cuid", () => {
    expect(idParamSchema.safeParse({ id: "clh3x8f9q0000qzrmn831i7hb" }).success).toBe(true);
  });

  it("rejects a non-cuid string", () => {
    expect(idParamSchema.safeParse({ id: "not-a-cuid" }).success).toBe(false);
  });
});

describe("slugParamSchema", () => {
  it("accepts a non-empty slug", () => {
    expect(slugParamSchema.safeParse({ slug: "test-product" }).success).toBe(true);
  });

  it("rejects an empty slug", () => {
    expect(slugParamSchema.safeParse({ slug: "" }).success).toBe(false);
  });
});

describe("paginationQuerySchema", () => {
  it("defaults page to 1 and limit to 20 when omitted", () => {
    const result = paginationQuerySchema.parse({});
    expect(result).toEqual({ page: 1, limit: 20 });
  });

  it("coerces string query params to numbers", () => {
    const result = paginationQuerySchema.parse({ page: "3", limit: "50" });
    expect(result).toEqual({ page: 3, limit: 50 });
  });

  it("rejects a limit above 100", () => {
    expect(paginationQuerySchema.safeParse({ limit: "101" }).success).toBe(false);
  });

  it("rejects a non-positive page", () => {
    expect(paginationQuerySchema.safeParse({ page: "0" }).success).toBe(false);
  });
});
