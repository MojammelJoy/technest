import { createApp } from "@/app";
import { env } from "@config/env";
import { logger } from "@config/logger";
import { prisma } from "@lib/prisma";

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`TechNest API listening on port ${env.PORT} [${env.NODE_ENV}]`);
});

async function shutdown(signal: string): Promise<void> {
  logger.info(`${signal} received — shutting down gracefully`);

  server.close(async () => {
    await prisma.$disconnect();
    logger.info("HTTP server closed, database disconnected");
    process.exit(0);
  });

  /* Force-exit if connections don't drain in time, so a stuck shutdown
     never hangs a container/orchestrator's stop command indefinitely. */
  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", { reason });
  throw reason instanceof Error ? reason : new Error(String(reason));
});

process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception — shutting down", { error: err });
  process.exit(1);
});
