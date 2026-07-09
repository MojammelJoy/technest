import { env } from "@config/env";
import { logger } from "@config/logger";

/* No email provider is wired up yet (out of scope for the auth module —
   the tech stack for this module is Prisma/JWT/bcrypt/Zod only). This
   stub logs what WOULD be sent so verification/reset flows are fully
   testable end-to-end today; swap the body of each function for a real
   provider (Resend, SendGrid, nodemailer + SMTP, ...) later without
   touching any calling code, since the function signatures won't change. */

export async function sendVerificationEmail(email: string, rawToken: string): Promise<void> {
  const link = `${env.FRONTEND_URL}/auth/verify-email?token=${rawToken}`;
  logger.info(`[email:stub] Verification email to ${email}`, { link });
  return Promise.resolve();
}

export async function sendPasswordResetEmail(email: string, rawToken: string): Promise<void> {
  const link = `${env.FRONTEND_URL}/auth/reset-password?token=${rawToken}`;
  logger.info(`[email:stub] Password reset email to ${email}`, { link });
  return Promise.resolve();
}
