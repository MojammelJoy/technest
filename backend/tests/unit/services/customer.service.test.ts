import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";
import { makeUser } from "../../helpers/fixtures";
import * as customerService from "@services/customer.service";
import { NotFoundError } from "@utils/AppError";

describe("listCustomers", () => {
  it("applies role and isEmailVerified filters, and free-text search", async () => {
    prismaMock.user.findMany.mockResolvedValue([]);
    prismaMock.user.count.mockResolvedValue(0);

    await customerService.listCustomers({ page: 1, limit: 20, role: "ADMIN", isEmailVerified: true, q: "jane" });

    expect(prismaMock.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          role: "ADMIN",
          isEmailVerified: true,
          OR: expect.arrayContaining([{ email: { contains: "jane", mode: "insensitive" } }]),
        }),
      })
    );
  });

  it("strips passwordHash from every listed customer", async () => {
    prismaMock.user.findMany.mockResolvedValue([makeUser({ passwordHash: "secret" })]);
    prismaMock.user.count.mockResolvedValue(1);

    const result = await customerService.listCustomers({ page: 1, limit: 20 });
    expect(result.customers[0]).not.toHaveProperty("passwordHash");
  });
});

describe("getCustomerById", () => {
  it("throws NotFoundError for a missing customer", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(customerService.getCustomerById("missing")).rejects.toThrow(NotFoundError);
  });

  it("counts ALL orders for totalOrders but only sums PAID ones for totalSpent", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: "user_1" }));
    prismaMock.order.count.mockResolvedValue(7); // all orders, any payment status
    prismaMock.order.aggregate.mockResolvedValue({ _sum: { total: new Prisma.Decimal(250.5) } } as never);
    prismaMock.order.findFirst.mockResolvedValue({ createdAt: new Date("2026-02-01T00:00:00Z") } as never);

    const result = await customerService.getCustomerById("user_1");

    expect(prismaMock.order.count).toHaveBeenCalledWith({ where: { userId: "user_1" } });
    expect(prismaMock.order.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "user_1", paymentStatus: "PAID" } })
    );
    expect(result.totalOrders).toBe(7);
    expect(result.totalSpent).toBe(250.5);
    expect(result.lastOrderAt).toEqual(new Date("2026-02-01T00:00:00Z"));
  });

  it("defaults totalSpent to 0 and lastOrderAt to null when there are no orders", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser());
    prismaMock.order.count.mockResolvedValue(0);
    prismaMock.order.aggregate.mockResolvedValue({ _sum: { total: null } } as never);
    prismaMock.order.findFirst.mockResolvedValue(null);

    const result = await customerService.getCustomerById("user_1");
    expect(result.totalSpent).toBe(0);
    expect(result.lastOrderAt).toBeNull();
  });
});

describe("updateCustomerRole", () => {
  it("throws NotFoundError for a missing customer", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(customerService.updateCustomerRole("missing", "ADMIN")).rejects.toThrow(NotFoundError);
  });

  it("updates the role and returns the sanitized user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: "user_1" }));
    prismaMock.user.update.mockResolvedValue(makeUser({ id: "user_1", role: "ADMIN" }));

    const result = await customerService.updateCustomerRole("user_1", "ADMIN");
    expect(result.role).toBe("ADMIN");
    expect(prismaMock.user.update).toHaveBeenCalledWith({ where: { id: "user_1" }, data: { role: "ADMIN" } });
  });
});
