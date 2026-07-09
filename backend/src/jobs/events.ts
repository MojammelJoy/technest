import { z } from "zod";

/* Inngest v4 dropped client-level event schema maps in favor of typing
   each event at its call sites — so the event name lives here as a
   single source of truth (used both as the function trigger and the
   `inngest.send()` name) alongside the Zod schema that validates its
   payload, satisfying "validate all inputs with Zod" for job events
   the same way it already applies to HTTP request bodies. */
export const EVENTS = {
  VERIFICATION_EMAIL_REQUESTED: "email/verification.requested",
  PASSWORD_RESET_EMAIL_REQUESTED: "email/password-reset.requested",
} as const;

export const verificationEmailRequestedSchema = z.object({
  email: z.string().email(),
  token: z.string().min(1),
});
export type VerificationEmailRequestedData = z.infer<typeof verificationEmailRequestedSchema>;

export const passwordResetEmailRequestedSchema = z.object({
  email: z.string().email(),
  token: z.string().min(1),
});
export type PasswordResetEmailRequestedData = z.infer<typeof passwordResetEmailRequestedSchema>;
