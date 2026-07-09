import { z } from "zod";
import { AUTH } from "@config/constants";

const emailSchema = z.string().min(1, "Email is required").email("Please enter a valid email address").toLowerCase().trim();

/* Applied to registration and password reset — login intentionally does
   NOT reuse this, since tightening rules later shouldn't lock out
   existing users trying to sign in with their current password. */
const passwordSchema = z
  .string()
  .min(AUTH.PASSWORD_MIN_LENGTH, `Password must be at least ${AUTH.PASSWORD_MIN_LENGTH} characters`)
  .max(AUTH.PASSWORD_MAX_LENGTH, `Password must be at most ${AUTH.PASSWORD_MAX_LENGTH} characters`)
  .regex(/[a-zA-Z]/, "Password must contain at least one letter")
  .regex(/[0-9]/, "Password must contain at least one number");

/* .trim() must run BEFORE .min()/.max() — otherwise the length check
   validates the untrimmed string while the final stored value is
   trimmed afterward, so whitespace-only input (e.g. "   ") satisfies
   the minimum length check but is then trimmed down to an empty
   string, letting a blank name through validation. */
const nameSchema = (label: string) =>
  z.string().trim().min(2, `${label} must be at least 2 characters`).max(50, `${label} is too long`);

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[\d\s\-()]{7,20}$/, "Please enter a valid phone number")
  .optional();

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: nameSchema("First name"),
  lastName: nameSchema("Last name"),
  phone: phoneSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: passwordSchema,
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Verification token is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
