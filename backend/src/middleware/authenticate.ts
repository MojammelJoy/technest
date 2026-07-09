import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "@services/jwt.service";
import { UnauthorizedError } from "@utils/AppError";
import { AUTH } from "@config/constants";

function extractAccessToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice("Bearer ".length);
  }
  /* Fall back to the signed cookie so browser clients that don't manage
     tokens in JS can still authenticate purely via cookies. */
  return req.signedCookies?.[AUTH.ACCESS_TOKEN_COOKIE_NAME] as string | undefined;
}

/* Stateless by design — trusts the JWT signature/expiry rather than
   hitting the database on every request. Anything needing fresh user
   data (name, verification status, ...) should call GET /auth/me. */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const token = extractAccessToken(req);

  if (!token) {
    throw new UnauthorizedError("Authentication required");
  }

  /* jwt.verify throws TokenExpiredError/JsonWebTokenError on failure —
     both are mapped to a 401 by the global error handler. */
  const payload = verifyAccessToken(token);

  req.user = { id: payload.sub, email: payload.email, role: payload.role };
  next();
}
