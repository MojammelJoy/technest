import { describe, it, expect, vi } from "vitest";
import type { Response } from "express";
import { setRefreshTokenCookie, clearRefreshTokenCookie, setAccessTokenCookie, clearAccessTokenCookie } from "@utils/cookies";

function makeMockRes(): Response {
  return {
    cookie: vi.fn(),
    clearCookie: vi.fn(),
  } as unknown as Response;
}

describe("cookie helpers", () => {
  it("sets the refresh token cookie httpOnly, signed, and scoped to the auth path", () => {
    const res = makeMockRes();
    const expiresAt = new Date("2026-02-01T00:00:00Z");
    setRefreshTokenCookie(res, "refresh-token-value", expiresAt);

    expect(res.cookie).toHaveBeenCalledWith(
      "refreshToken",
      "refresh-token-value",
      expect.objectContaining({ httpOnly: true, signed: true, expires: expiresAt, path: "/api/v1/auth" })
    );
  });

  it("clears the refresh token cookie with matching options", () => {
    const res = makeMockRes();
    clearRefreshTokenCookie(res);
    expect(res.clearCookie).toHaveBeenCalledWith(
      "refreshToken",
      expect.objectContaining({ httpOnly: true, signed: true, path: "/api/v1/auth" })
    );
  });

  it("sets the access token cookie scoped to the whole app", () => {
    const res = makeMockRes();
    setAccessTokenCookie(res, "access-token-value");
    expect(res.cookie).toHaveBeenCalledWith(
      "accessToken",
      "access-token-value",
      expect.objectContaining({ httpOnly: true, signed: true, path: "/" })
    );
  });

  it("clears the access token cookie", () => {
    const res = makeMockRes();
    clearAccessTokenCookie(res);
    expect(res.clearCookie).toHaveBeenCalledWith("accessToken", expect.objectContaining({ path: "/" }));
  });
});
