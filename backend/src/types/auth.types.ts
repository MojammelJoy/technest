import type { Role, User } from "@prisma/client";

/* Decoded access-token payload, and what ends up on `req.user` after
   the `authenticate` middleware runs. */
export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: Role;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
}

/* Refresh tokens only need to identify the user — no role/email, since a
   refresh doesn't authorize API access by itself. The specific session
   record is looked up by hashing the raw token and matching it against
   RefreshToken.tokenHash, not by an id embedded in the payload. */
export interface RefreshTokenPayload {
  sub: string;
}

/* User shape returned to clients — never include passwordHash or any
   verification/reset token fields. */
export type SafeUser = Omit<
  User,
  "passwordHash" | "emailVerificationToken" | "emailVerificationExpiry" | "passwordResetToken" | "passwordResetExpiry"
>;
