import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";
import * as dashboardService from "@services/dashboard.service";

describe("getDashboardStats", () => {
  it("computes totals, growth percentages, and avgOrderValue", async () => {
    prismaMock.order.aggregate
      .mockResolvedValueOnce({ _sum: { total: new Prisma.Decimal(1000) } } as never) // total revenue
      .mockResolvedValueOnce({ _sum: { total: new Prisma.Decimal(300) } } as never) // current period revenue
      .mockResolvedValueOnce({ _sum: { total: new Prisma.Decimal(200) } } as never); // previous period revenue

    prismaMock.order.count
      .mockResolvedValueOnce(10) // total orders
      .mockResolvedValueOnce(4) // current period orders
      .mockResolvedValueOnce(2); // previous period orders

    prismaMock.user.count
      .mockResolvedValueOnce(50) // total customers
      .mockResolvedValueOnce(6) // current period customers
      .mockResolvedValueOnce(3); // previous period customers

    prismaMock.product.count.mockResolvedValue(25);
    prismaMock.order.findMany.mockResolvedValue([]);

    const result = await dashboardService.getDashboardStats();

    expect(result.totalRevenue).toBe(1000);
    expect(result.totalOrders).toBe(10);
    expect(result.totalCustomers).toBe(50);
    expect(result.totalProducts).toBe(25);
    expect(result.avgOrderValue).toBe(100); // 1000 / 10
    expect(result.revenueGrowth).toBe(50); // (300-200)/200 * 100
    expect(result.ordersGrowth).toBe(100); // (4-2)/2 * 100
    expect(result.customersGrowth).toBe(100); // (6-3)/3 * 100
  });

  it("defaults avgOrderValue to 0 when there are no orders", async () => {
    prismaMock.order.aggregate.mockResolvedValue({ _sum: { total: null } } as never);
    prismaMock.order.count.mockResolvedValue(0);
    prismaMock.user.count.mockResolvedValue(0);
    prismaMock.product.count.mockResolvedValue(0);
    prismaMock.order.findMany.mockResolvedValue([]);

    const result = await dashboardService.getDashboardStats();
    expect(result.avgOrderValue).toBe(0);
    expect(result.totalRevenue).toBe(0);
  });
});
