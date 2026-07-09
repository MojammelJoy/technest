import { sendVerificationEmailJob } from "@/jobs/functions/sendVerificationEmail";
import { sendPasswordResetEmailJob } from "@/jobs/functions/sendPasswordResetEmail";
import { cleanupExpiredTokensJob } from "@/jobs/functions/cleanupExpiredTokens";
import { deactivateExpiredCouponsJob } from "@/jobs/functions/deactivateExpiredCoupons";
import { cancelStalePendingOrdersJob } from "@/jobs/functions/cancelStalePendingOrders";

/* Every job is independent — no function calls another, shares mutable
   state, or depends on another's success. Each can fail, retry, or be
   disabled without affecting the rest. */
export const inngestFunctions = [
  sendVerificationEmailJob,
  sendPasswordResetEmailJob,
  cleanupExpiredTokensJob,
  deactivateExpiredCouponsJob,
  cancelStalePendingOrdersJob,
];
