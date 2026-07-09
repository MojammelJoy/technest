import { prisma } from "@lib/prisma";
import { ORDER_INCLUDE } from "@services/order.service";
import { toOrderResponse } from "@utils/orderMapper";
import { calculateGrowthPercent, getComparisonPeriods } from "@utils/analytics";
import type { DashboardStatsResponse } from "@/types/dashboard.types";

const GROWTH_WINDOW_DAYS = 30;
const RECENT_ORDERS_LIMIT = 5;

/* "Revenue" throughout this module means the sum of PAID orders only —
   an order that was placed but never paid (or failed/was refunded)
   didn't actually bring in money. */
export async function getDashboardStats(): Promise<DashboardStatsResponse> {
  const { current, previous } = getComparisonPeriods(GROWTH_WINDOW_DAYS);

  const [
    totalRevenueAgg,
    totalOrders,
    totalCustomers,
    totalProducts,
    currentRevenueAgg,
    previousRevenueAgg,
    currentOrders,
    previousOrders,
    currentCustomers,
    previousCustomers,
    recentOrders,
  ] = await Promise.all([
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count(),
    prisma.order.aggregate({
      where: { paymentStatus: "PAID", createdAt: { gte: current.start, lte: current.end } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: "PAID", createdAt: { gte: previous.start, lt: previous.end } },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { createdAt: { gte: current.start, lte: current.end } } }),
    prisma.order.count({ where: { createdAt: { gte: previous.start, lt: previous.end } } }),
    prisma.user.count({ where: { role: "CUSTOMER", createdAt: { gte: current.start, lte: current.end } } }),
    prisma.user.count({ where: { role: "CUSTOMER", createdAt: { gte: previous.start, lt: previous.end } } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: RECENT_ORDERS_LIMIT, include: ORDER_INCLUDE }),
  ]);

  const totalRevenue = totalRevenueAgg._sum.total?.toNumber() ?? 0;

  return {
    totalRevenue,
    totalOrders,
    totalCustomers,
    totalProducts,
    avgOrderValue: totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0,
    revenueGrowth: calculateGrowthPercent(
      currentRevenueAgg._sum.total?.toNumber() ?? 0,
      previousRevenueAgg._sum.total?.toNumber() ?? 0
    ),
    ordersGrowth: calculateGrowthPercent(currentOrders, previousOrders),
    customersGrowth: calculateGrowthPercent(currentCustomers, previousCustomers),
    recentOrders: recentOrders.map(toOrderResponse),
  };
}
