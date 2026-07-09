import { inngest } from "@lib/inngestClient";
import { prisma } from "@lib/prisma";
import { JOBS } from "@config/constants";

/* Not strictly required for correctness — resolveCouponDiscount already
   rejects an expired coupon at usage time regardless of isActive. This
   is purely hygiene: keeps the admin coupon list's isActive flag
   reflecting reality instead of staying stuck on "active" forever. */
export const deactivateExpiredCouponsJob = inngest.createFunction(
  { id: "deactivate-expired-coupons", retries: 2, triggers: { cron: JOBS.CRON.DEACTIVATE_EXPIRED_COUPONS } },
  async ({ step }) => {
    const result = await step.run("deactivate-expired-coupons", () =>
      prisma.coupon.updateMany({
        where: { isActive: true, expiresAt: { lt: new Date() } },
        data: { isActive: false },
      })
    );

    return { deactivatedCount: result.count };
  }
);
