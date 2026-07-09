import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { corsOptions, apiRateLimiter } from "@middleware/security";
import { errorHandler } from "@middleware/errorHandler";
import { notFoundHandler } from "@middleware/notFoundHandler";
import { morganStream, logger } from "@config/logger";
import { env } from "@config/env";
import routes from "@routes/index";
import { sendSuccess } from "@utils/apiResponse";
import { asyncHandler } from "@utils/asyncHandler";
import * as paymentService from "@services/payment.service";

export function createApp(): Application {
  const app = express();

  /* Express sits behind a reverse proxy (nginx, Render, Railway, ...) in
     production — trust it for correct client IPs (rate limiting, logs). */
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(compression());

  /* Stripe webhook signature verification needs the exact raw request
     bytes, which are lost the moment express.json() parses them — so
     this route is registered with express.raw() BEFORE the global JSON
     parser below runs for every other route. It intentionally bypasses
     the payment router (and JSON body parsing entirely) for this reason. */
  app.post(
    `/api/${env.API_VERSION}/payments/webhook/stripe`,
    express.raw({ type: "application/json" }),
    asyncHandler(async (req, res) => {
      await paymentService.handleStripeWebhook(req.body as Buffer, req.headers);
      sendSuccess(res, { received: true });
    })
  );

  app.use(express.json({ limit: "10kb" }));
  app.use(express.urlencoded({ extended: true, limit: "10kb" }));
  app.use(cookieParser(env.COOKIE_SECRET));

  app.use(morgan(env.isDev ? "dev" : "combined", { stream: morganStream }));

  app.use(apiRateLimiter);

  app.get("/", (_req, res) => {
    sendSuccess(res, {
      name: "TechNest API",
      version: env.API_VERSION,
      status: "running",
    });
  });

  app.use("/api", routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  logger.info("Express application configured");

  return app;
}
