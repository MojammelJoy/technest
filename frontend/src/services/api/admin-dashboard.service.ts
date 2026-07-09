import { getKey } from "@/services/axiosInstance";
import { dashboardStats } from "@/data";
import { env } from "@/config/env";
import type { DashboardStats } from "@/types";

export const adminDashboardService = {
  async getStats(): Promise<DashboardStats> {
    if (env.USE_MOCK_DATA) return dashboardStats;
    return getKey<DashboardStats>("/admin/dashboard", "stats");
  },

  async getSalesAnalytics(params?: Record<string, unknown>): Promise<unknown> {
    if (env.USE_MOCK_DATA) return null;
    return getKey<unknown>("/admin/analytics/sales", "sales", params);
  },

  async getRevenueAnalytics(params?: Record<string, unknown>): Promise<unknown> {
    if (env.USE_MOCK_DATA) return null;
    return getKey<unknown>("/admin/analytics/revenue", "revenue", params);
  },
};
