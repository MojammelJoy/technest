import { describe, it, expect, vi } from "vitest";
import type { Request, Response } from "express";
import { notFoundHandler } from "@middleware/notFoundHandler";

describe("notFoundHandler", () => {
  it("responds with a 404 envelope naming the missing route", () => {
    const req = { method: "GET", originalUrl: "/api/v1/nope" } as Request;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as unknown as Response;

    notFoundHandler(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: "Route not found: GET /api/v1/nope" },
    });
  });
});
