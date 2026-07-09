import { getKey, patchKey } from "@/services/axiosInstance";
import { users as mockUsers, getUserById } from "@/data";
import { env } from "@/config/env";
import type { User, UserRole } from "@/types";

const ENDPOINT = "/admin/customers";

export const adminCustomerService = {
  async list(params?: Record<string, unknown>): Promise<User[]> {
    if (env.USE_MOCK_DATA) return mockUsers;
    return getKey<User[]>(ENDPOINT, "customers", params);
  },

  async getById(id: string): Promise<User> {
    if (env.USE_MOCK_DATA) {
      const user = getUserById(id);
      if (!user) throw new Error(`Customer not found: ${id}`);
      return user;
    }
    return getKey<User>(`${ENDPOINT}/${id}`, "customer");
  },

  /** Superadmin-only on the backend — granting/revoking admin rights. */
  async updateRole(id: string, role: UserRole): Promise<User> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const existing = getUserById(id);
      return { ...existing, role } as unknown as User;
    }
    return patchKey<User>(`${ENDPOINT}/${id}/role`, "customer", { role: role.toUpperCase() });
  },
};
