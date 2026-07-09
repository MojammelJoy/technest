import type { User } from "@prisma/client";
import type { SafeUser } from "@/types/auth.types";

/* Strips password hash and every verification/reset token field before
   a User record is ever serialized into an API response. */
export function sanitizeUser(user: User): SafeUser {
  const {
    passwordHash: _passwordHash,
    emailVerificationToken: _emailVerificationToken,
    emailVerificationExpiry: _emailVerificationExpiry,
    passwordResetToken: _passwordResetToken,
    passwordResetExpiry: _passwordResetExpiry,
    ...safeUser
  } = user;
  return safeUser;
}
