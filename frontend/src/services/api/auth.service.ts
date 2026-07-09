import { get, post } from "@/services/axiosInstance";
import { mockAuthApi } from "@/data";
import { env } from "@/config/env";
import type { LoginInput, RegisterInput } from "@/lib/validators";
import type { UserProfile, AuthTokens } from "@/types";

export interface AuthResponse {
  user: UserProfile;
  tokens: AuthTokens;
}

/* Shape actually returned by the real backend for a user (see
   auth.controller.ts) — role is an uppercase Prisma enum, there's no
   `displayName`/`addresses` (those are frontend-only conveniences), and
   only an access token ever reaches JS (the refresh token is an
   httpOnly cookie). Note there is no `status` field at all — the
   Prisma `User` model has no account-status concept — so it must not
   be treated as always present here. */
interface BackendUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string | null;
  phone?: string | null;
  role: string;
  isEmailVerified: boolean;
  createdAt: string;
}

function normalizeUser(user: BackendUser): UserProfile {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    displayName: `${user.firstName} ${user.lastName}`,
    avatar: user.avatar ?? undefined,
    phone: user.phone ?? undefined,
    role: user.role.toLowerCase() as UserProfile["role"],
    /* Backend has no account-status field to read — every user it
       returns is implicitly active (it has no suspension/ban flow). */
    status: "active",
    isEmailVerified: user.isEmailVerified,
    addresses: [],
    createdAt: user.createdAt,
  };
}

export const authService = {
  async login(credentials: LoginInput): Promise<AuthResponse> {
    if (env.USE_MOCK_DATA) {
      const result = await mockAuthApi.login(credentials.email, credentials.password);
      return result as unknown as AuthResponse;
    }
    const data = await post<{ user: BackendUser; accessToken: string }>("/auth/login", credentials);
    return { user: normalizeUser(data.user), tokens: { accessToken: data.accessToken } };
  },

  async register(data: RegisterInput): Promise<AuthResponse> {
    if (env.USE_MOCK_DATA) {
      const result = await mockAuthApi.register({
        firstName: data.firstName,
        lastName:  data.lastName,
        email:     data.email,
      });
      return result as unknown as AuthResponse;
    }
    const res = await post<{ user: BackendUser; accessToken: string }>("/auth/register", data);
    return { user: normalizeUser(res.user), tokens: { accessToken: res.accessToken } };
  },

  async logout(): Promise<void> {
    if (env.USE_MOCK_DATA) return;
    return post<void>("/auth/logout");
  },

  /** Only used for a manual/explicit refresh — the axios response
   * interceptor handles the automatic 401-triggered refresh itself. */
  async refreshToken(): Promise<{ accessToken: string }> {
    return post<{ accessToken: string }>("/auth/refresh");
  },

  async getCurrentUser(): Promise<UserProfile> {
    const data = await get<{ user: BackendUser }>("/auth/me");
    return normalizeUser(data.user);
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 1200));
      return { message: "Reset link sent" };
    }
    return post<{ message: string }>("/auth/forgot-password", { email });
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 1200));
      return { message: "Password reset successful" };
    }
    return post<{ message: string }>("/auth/reset-password", { token, password });
  },
};
