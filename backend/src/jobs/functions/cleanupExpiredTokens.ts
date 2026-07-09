import { inngest } from "@lib/inngestClient";
import { prisma } from "@lib/prisma";
import { JOBS } from "@config/constants";

/* Refresh tokens accumulate forever otherwise — every login/refresh
   creates a row, and revoked/expired ones are never removed. */
export const cleanupExpiredTokensJob = inngest.createFunction(
  { id: "cleanup-expired-refresh-tokens", retries: 2, triggers: { cron: JOBS.CRON.CLEANUP_EXPIRED_TOKENS } },
  async ({ step }) => {
    const result = await step.run("delete-expired-and-revoked-tokens", () =>
      prisma.refreshToken.deleteMany({
        where: { OR: [{ expiresAt: { lt: new Date() } }, { revokedAt: { not: null } }] },
      })
    );

    return { deletedCount: result.count };
  }
);
