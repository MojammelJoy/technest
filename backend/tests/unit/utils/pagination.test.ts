import { describe, it, expect } from "vitest";
import { getPaginationArgs, buildPaginationMeta } from "@utils/pagination";

describe("getPaginationArgs", () => {
  it("computes skip/take from page and limit", () => {
    expect(getPaginationArgs({ page: 1, limit: 20 })).toEqual({ skip: 0, take: 20 });
    expect(getPaginationArgs({ page: 3, limit: 10 })).toEqual({ skip: 20, take: 10 });
  });
});

describe("buildPaginationMeta", () => {
  it("computes totalPages and hasNextPage/hasPrevPage in the middle of a range", () => {
    const meta = buildPaginationMeta({ page: 2, limit: 10 }, 45);
    expect(meta).toEqual({
      page: 2,
      limit: 10,
      total: 45,
      totalPages: 5,
      hasNextPage: true,
      hasPrevPage: true,
    });
  });

  it("reports no previous page on page 1", () => {
    const meta = buildPaginationMeta({ page: 1, limit: 10 }, 45);
    expect(meta.hasPrevPage).toBe(false);
    expect(meta.hasNextPage).toBe(true);
  });

  it("reports no next page on the last page", () => {
    const meta = buildPaginationMeta({ page: 5, limit: 10 }, 45);
    expect(meta.hasNextPage).toBe(false);
    expect(meta.hasPrevPage).toBe(true);
  });

  it("floors totalPages at 1 even when there are zero results", () => {
    const meta = buildPaginationMeta({ page: 1, limit: 10 }, 0);
    expect(meta.totalPages).toBe(1);
    expect(meta.hasNextPage).toBe(false);
    expect(meta.hasPrevPage).toBe(false);
  });
});
