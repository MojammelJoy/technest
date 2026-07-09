import type { Role } from "@prisma/client";
import { signAccessToken } from "@services/jwt.service";
import type { AccessTokenPayload } from "@/types/auth.types";

interface TokenOverrides {
  sub?: string;
  email?: string;
  role?: Role;
}

/* Reuses the real signAccessToken so tokens are byte-for-byte what the
   app itself issues — no parallel signing logic to drift out of sync. */
export function makeAccessToken(overrides: TokenOverrides = {}): string {
  const payload: AccessTokenPayload = {
    sub: overrides.sub ?? "test-user-id",
    email: overrides.email ?? "test@example.com",
    role: overrides.role ?? "CUSTOMER",
  };
  return signAccessToken(payload);
}

export function authHeader(overrides?: TokenOverrides): string {
  return `Bearer ${makeAccessToken(overrides)}`;
}
