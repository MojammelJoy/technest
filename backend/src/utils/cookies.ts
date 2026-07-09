import type { Response } from "express";
import { env } from "@config/env";
import { AUTH } from "@config/constants";
import { parseDurationToMs } from "@utils/duration";

/* httpOnly on both cookies so client-side JS can never read either token
   (defense-in-depth against XSS token theft). Clients that prefer
   header-based auth can still use the accessToken returned in the JSON
   response body instead of relying on the cookie — the `authenticate`
   middleware accepts either. `sameSite: "lax"` + `secure` in production
   stops the cookie being sent cross-site while still working for
   same-site top-level navigation. */
export function setRefreshTokenCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(AUTH.REFRESH_TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax",
    signed: true,
    expires: expiresAt,
    path: `/api/${env.API_VERSION}/auth`,
  });
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(AUTH.REFRESH_TOKEN_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax",
    signed: true,
    path: `/api/${env.API_VERSION}/auth`,
  });
}

export function setAccessTokenCookie(res: Response, token: string): void {
  res.cookie(AUTH.ACCESS_TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax",
    signed: true,
    expires: new Date(Date.now() + parseDurationToMs(env.JWT_EXPIRES_IN)),
    path: "/",
  });
}

export function clearAccessTokenCookie(res: Response): void {
  res.clearCookie(AUTH.ACCESS_TOKEN_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax",
    signed: true,
    path: "/",
  });
}
