import { describe, it, expect, vi } from "vitest";
import type { Response } from "express";
import { sendSuccess, sendError } from "@utils/apiResponse";

function makeMockRes(): Response {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("sendSuccess", () => {
  it("defaults to status 200 with no meta key when meta is omitted", () => {
    const res = makeMockRes();
    sendSuccess(res, { id: 1 });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true, data: { id: 1 } });
  });

  it("uses the given status code", () => {
    const res = makeMockRes();
    sendSuccess(res, { id: 1 }, 201);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it("includes meta when provided", () => {
    const res = makeMockRes();
    sendSuccess(res, { items: [] }, 200, { pagination: { page: 1 } });
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: { items: [] },
      meta: { pagination: { page: 1 } },
    });
  });
});

describe("sendError", () => {
  it("defaults to status 500 with no details key when details is omitted", () => {
    const res = makeMockRes();
    sendError(res, "Something broke");
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: { message: "Something broke" } });
  });

  it("uses the given status code and includes details when provided", () => {
    const res = makeMockRes();
    sendError(res, "Validation failed", 422, { field: ["required"] });
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: "Validation failed", details: { field: ["required"] } },
    });
  });
});
