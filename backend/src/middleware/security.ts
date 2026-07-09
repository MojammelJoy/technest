import type { CorsOptions } from "cors";
import rateLimit from "express-rate-limit";
import { env } from "@config/env";
import { sendError } from "@utils/apiResponse";

/* Only the origins listed in CORS_ORIGIN may call this API with
   credentials. Requests with no Origin header (curl, server-to-server,
   mobile apps) are allowed through since there's no origin to check. */
export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || env.corsOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

/* Applied globally to every request; individual routers (e.g. auth) can
   layer a stricter limiter on top for sensitive endpoints. */
export const apiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(res, "Too many requests. Please try again later.", 429);
  },
});

/* Much stricter — applied only to login/register/forgot-password, which
   are the endpoints a credential-stuffing or user-enumeration attack
   would actually hammer. */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req, res) => {
    sendError(res, "Too many attempts. Please try again later.", 429);
  },
});
