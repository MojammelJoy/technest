import { prisma } from "@lib/prisma";
import { getBucketKey, generateBucketKeys, type BucketGranularity } from "@utils/analytics";
import type { AnalyticsPeriod } from "@validators/analytics.validator";
import type { SalesDataPoint, TopProduct, TopCategory, RevenueAnalyticsResponse } from "@/types/analytics.types";

const PERIOD_CONFIG: Record<AnalyticsPeriod, { days: number; granularity: BucketGranularity }> = {
  "7d": { days: 7, granularity: "day" },
  "30d": { days: 30, granularity: "day" },
  "90d": { days: 90, granularity: "week" },
  "12m": { days: 365, granularity: "month" },
};

function periodStartDate(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

/* "orders" counts every order placed in the bucket; "revenue" only
   counts the PAID ones — a placed-but-unpaid order shouldn't inflate
   the revenue line while still showing up as sales activity. */
export async function getSalesAnalytics(period: AnalyticsPeriod): Promise<SalesDataPoint[]> {
  const { days, granularity } = PERIOD_CONFIG[period];
  const startDate = periodStartDate(days);
  const endDate = new Date();

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: startDate, lte: endDate } },
    select: { createdAt: true, total: true, paymentStatus: true },
  });

  const buckets = new Map<string, SalesDataPoint>();
  for (const key of generateBucketKeys(startDate, endDate, granularity)) {
    buckets.set(key, { date: key, revenue: 0, orders: 0 });
  }

  for (const order of orders) {
    const key = getBucketKey(order.createdAt, granularity);
    const bucket = buckets.get(key);
    if (!bucket) continue; // outside the generated range due to a boundary rounding edge case
    bucket.orders += 1;
    if (order.paymentStatus === "PAID") {
      bucket.revenue += order.total.toNumber();
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export async function getRevenueAnalytics(period: AnalyticsPeriod): Promise<RevenueAnalyticsResponse> {
  const { days } = PERIOD_CONFIG[period];
  const startDate = periodStartDate(days);

  const [orderItems, paymentBreakdown] = await Promise.all([
    prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: startDate }, paymentStatus: "PAID" } },
      select: {
        productId: true,
        productName: true,
        thumbnailUrl: true,
        price: true,
        quantity: true,
        product: { select: { category: { select: { id: true, name: true } } } },
      },
    }),
    prisma.order.groupBy({
      by: ["paymentMethod"],
      where: { createdAt: { gte: startDate }, paymentStatus: "PAID" },
      _sum: { total: true },
      _count: true,
    }),
  ]);

  /* Aggregated in memory rather than via a SQL join+group-by — Prisma's
     groupBy can't sum a derived `price * quantity` expression, and the
     per-period order-item volume here doesn't justify raw SQL. */
  const productTotals = new Map<string, TopProduct>();
  const categoryTotals = new Map<string, TopCategory>();

  for (const item of orderItems) {
    const lineTotal = item.price.toNumber() * item.quantity;

    const product = productTotals.get(item.productId) ?? {
      productId: item.productId,
      productName: item.productName,
      productImage: item.thumbnailUrl,
      totalSold: 0,
      totalRevenue: 0,
    };
    product.totalSold += item.quantity;
    product.totalRevenue += lineTotal;
    productTotals.set(item.productId, product);

    const category = item.product.category;
    if (category) {
      const categoryEntry = categoryTotals.get(category.id) ?? {
        categoryId: category.id,
        categoryName: category.name,
        totalSold: 0,
        revenue: 0,
      };
      categoryEntry.totalSold += item.quantity;
      categoryEntry.revenue += lineTotal;
      categoryTotals.set(category.id, categoryEntry);
    }
  }

  const TOP_N = 10;
  const topProducts = Array.from(productTotals.values())
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, TOP_N);
  const topCategories = Array.from(categoryTotals.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, TOP_N);

  const revenueByPaymentMethod = paymentBreakdown.map((row) => ({
    paymentMethod: row.paymentMethod,
    revenue: row._sum.total?.toNumber() ?? 0,
    orderCount: row._count,
  }));

  return { topProducts, topCategories, revenueByPaymentMethod };
}
