import type { Request, Response } from "express";
import { prisma } from "@lib/prisma";
import { sendSuccess } from "@utils/apiResponse";
import { asyncHandler } from "@utils/asyncHandler";

/* Liveness check — process is up and can respond. Used by uptime
   monitors / container orchestrators that don't need a DB round-trip. */
export function getLiveness(_req: Request, res: Response): void {
  sendSuccess(res, { status: "ok", timestamp: new Date().toISOString() });
}

/* Readiness check — process is up AND the database is reachable. Used
   before routing real traffic to this instance (e.g. k8s readiness probe). */
export const getReadiness = asyncHandler(async (_req: Request, res: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  sendSuccess(res, { status: "ok", database: "connected", timestamp: new Date().toISOString() });
});
