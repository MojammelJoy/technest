import { describe, it, expect, vi } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";
import * as analyticsService from "@services/analytics.service";

/* order.groupBy's real type is a heavily-overloaded generic based on the
   `by`/`select` args, which vitest-mock-extended can't expose a normal
   mockResolvedValue on directly — vi.mocked() unwraps it to a plain
   mock interface regardless of that signature. */
const groupByMock = vi.mocked(prismaMock.order.groupBy);

describe("getSalesAnalytics", () => {
  it("fills every day in the range with a zero-value bucket before applying real orders", async () => {
    prismaMock.order.findMany.mockResolvedValue([]);
    const result = await analyticsService.getSalesAnalytics("7d");
    expect(result).toHaveLength(8); // 7 days back through today, inclusive
    expect(result.every((point) => point.revenue === 0 && point.orders === 0)).toBe(true);
  });

  it("counts every order regardless of payment status, but only sums revenue for PAID ones", async () => {
    const today = new Date();
    prismaMock.order.findMany.mockResolvedValue([
      { createdAt: today, total: new Prisma.Decimal(100), paymentStatus: "PAID" },
      { createdAt: today, total: new Prisma.Decimal(50), paymentStatus: "PENDING" },
    ] as never);

    const result = await analyticsService.getSalesAnalytics("7d");
    const todayBucket = result[result.length - 1]!;
    expect(todayBucket.orders).toBe(2);
    expect(todayBucket.revenue).toBe(100);
  });

  it("returns results sorted chronologically", async () => {
    prismaMock.order.findMany.mockResolvedValue([]);
    const result = await analyticsService.getSalesAnalytics("30d");
    const dates = result.map((p) => p.date);
    expect(dates).toEqual([...dates].sort());
  });
});

describe("getRevenueAnalytics", () => {
  it("aggregates top products and top categories by revenue from order items", async () => {
    prismaMock.orderItem.findMany.mockResolvedValue([
      {
        productId: "p1",
        productName: "Laptop",
        thumbnailUrl: "img.jpg",
        price: new Prisma.Decimal(100),
        quantity: 2,
        product: { category: { id: "cat1", name: "Electronics" } },
      },
      {
        productId: "p1",
        productName: "Laptop",
        thumbnailUrl: "img.jpg",
        price: new Prisma.Decimal(100),
        quantity: 1,
        product: { category: { id: "cat1", name: "Electronics" } },
      },
    ] as never);
    groupByMock.mockResolvedValue([] as never);

    const result = await analyticsService.getRevenueAnalytics("30d");

    expect(result.topProducts).toHaveLength(1);
    expect(result.topProducts[0]).toMatchObject({ productId: "p1", totalSold: 3, totalRevenue: 300 });
    expect(result.topCategories[0]).toMatchObject({ categoryId: "cat1", totalSold: 3, revenue: 300 });
  });

  it("skips category aggregation for an order item with no category", async () => {
    prismaMock.orderItem.findMany.mockResolvedValue([
      {
        productId: "p1",
        productName: "Mystery Item",
        thumbnailUrl: "img.jpg",
        price: new Prisma.Decimal(50),
        quantity: 1,
        product: { category: null },
      },
    ] as never);
    groupByMock.mockResolvedValue([] as never);

    const result = await analyticsService.getRevenueAnalytics("30d");
    expect(result.topCategories).toHaveLength(0);
    expect(result.topProducts).toHaveLength(1);
  });

  it("limits results to the top 10 products/categories by revenue", async () => {
    const items = Array.from({ length: 15 }, (_, i) => ({
      productId: `p${i}`,
      productName: `Product ${i}`,
      thumbnailUrl: "img.jpg",
      price: new Prisma.Decimal(i + 1),
      quantity: 1,
      product: { category: { id: `cat${i}`, name: `Category ${i}` } },
    }));
    prismaMock.orderItem.findMany.mockResolvedValue(items as never);
    groupByMock.mockResolvedValue([] as never);

    const result = await analyticsService.getRevenueAnalytics("30d");
    expect(result.topProducts).toHaveLength(10);
    expect(result.topProducts[0]!.productId).toBe("p14"); // highest price = highest revenue
  });

  it("maps the payment-method breakdown from groupBy", async () => {
    prismaMock.orderItem.findMany.mockResolvedValue([]);
    groupByMock.mockResolvedValue([
      { paymentMethod: "COD", _sum: { total: new Prisma.Decimal(500) }, _count: 5 },
      { paymentMethod: "STRIPE", _sum: { total: null }, _count: 0 },
    ] as never);

    const result = await analyticsService.getRevenueAnalytics("30d");
    expect(result.revenueByPaymentMethod).toEqual([
      { paymentMethod: "COD", revenue: 500, orderCount: 5 },
      { paymentMethod: "STRIPE", revenue: 0, orderCount: 0 },
    ]);
  });
});
