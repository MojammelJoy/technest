import "dotenv/config";
import { z } from "zod";

/* Validate all required environment variables up front so the process
   fails fast at boot with a clear message, rather than crashing later
   on a `undefined` reference deep in a request handler. */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  API_VERSION: z.string().min(1).default("v1"),

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  JWT_EXPIRES_IN: z.string().min(1).default("15m"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be at least 16 characters"),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default("7d"),

  CORS_ORIGIN: z.string().min(1).default("http://localhost:5173"),
  FRONTEND_URL: z.string().min(1).default("http://localhost:5173"),
  /* This server's own publicly-reachable base URL — needed to build
     server-to-server callback URLs (SSLCommerz's IPN) that a third
     party must be able to reach, as opposed to FRONTEND_URL which is
     only ever opened in the customer's browser. */
  APP_URL: z.string().min(1).default("http://localhost:4000"),
  COOKIE_SECRET: z.string().min(16, "COOKIE_SECRET must be at least 16 characters"),

  LOG_LEVEL: z.enum(["error", "warn", "info", "http", "debug"]).default("info"),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),

  /* Payment provider credentials are intentionally optional at the env
     level — an unconfigured provider should only fail when someone
     actually tries to pay with it (see PaymentStrategyFactory), not
     block the whole app (and its other two payment methods) from
     booting. */
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  SSLCOMMERZ_STORE_ID: z.string().optional(),
  SSLCOMMERZ_STORE_PASSWORD: z.string().optional(),
  SSLCOMMERZ_IS_SANDBOX: z.coerce.boolean().default(true),

  /* Same "optional at the env level" reasoning as the payment providers
     above — uploads fail with a clear error only when actually
     attempted, not at boot. */
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  /* Unset in local dev — the Inngest Dev Server discovers and invokes
     functions over plain HTTP with no auth. Required in production so
     Inngest Cloud can sign requests and the SDK can authenticate events. */
  INNGEST_EVENT_KEY: z.string().optional(),
  INNGEST_SIGNING_KEY: z.string().optional(),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error("Invalid environment variables:");
    console.error(parsed.error.flatten().fieldErrors);
    process.exit(1);
  }

  return parsed.data;
}

const parsedEnv = loadEnv();

export const env = {
  ...parsedEnv,
  isDev: parsedEnv.NODE_ENV === "development",
  isProd: parsedEnv.NODE_ENV === "production",
  isTest: parsedEnv.NODE_ENV === "test",
  /* CORS_ORIGIN may be a comma-separated list of allowed origins */
  corsOrigins: parsedEnv.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
};

export type Env = typeof env;
