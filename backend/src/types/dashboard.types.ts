import type { OrderResponse } from "@/types/order.types";

export interface DashboardStatsResponse {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueGrowth: number;
  ordersGrowth: number;
  customersGrowth: number;
  avgOrderValue: number;
  recentOrders: OrderResponse[];
}
