import { PrismaClient } from "@prisma/client";
import { env } from "@config/env";

/* Reuse a single PrismaClient instance across dev hot-reloads (tsx watch
   re-executes this module on every restart otherwise, exhausting the
   database's connection pool). */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.isDev ? ["query", "warn", "error"] : ["warn", "error"],
  });

if (!env.isProd) {
  globalForPrisma.prisma = prisma;
}
