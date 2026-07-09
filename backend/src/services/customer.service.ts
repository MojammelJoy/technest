import type { Prisma } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { sanitizeUser } from "@utils/sanitizeUser";
import { getPaginationArgs, buildPaginationMeta, type PaginationMeta } from "@utils/pagination";
import { NotFoundError } from "@utils/AppError";
import type { CustomerListItem, CustomerDetail } from "@/types/customer.types";
import type { CustomerQueryInput } from "@validators/customer.validator";

export async function listCustomers(
  query: CustomerQueryInput
): Promise<{ customers: CustomerListItem[]; meta: PaginationMeta }> {
  const where: Prisma.UserWhereInput = {
    ...(query.role ? { role: query.role } : {}),
    ...(query.isEmailVerified !== undefined ? { isEmailVerified: query.isEmailVerified } : {}),
    ...(query.q
      ? {
          OR: [
            { email: { contains: query.q, mode: "insensitive" } },
            { firstName: { contains: query.q, mode: "insensitive" } },
            { lastName: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const { skip, take } = getPaginationArgs(query);

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.user.count({ where }),
  ]);

  return { customers: users.map(sanitizeUser), meta: buildPaginationMeta(query, total) };
}

export async function getCustomerById(id: string): Promise<CustomerDetail> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError("Customer not found");
  }

  /* totalOrders counts every order the customer has placed; totalSpent
     only sums PAID ones — an unpaid/cancelled order shouldn't inflate
     how much they've actually spent. */
  const [totalOrders, paidOrdersAgg, lastOrder] = await Promise.all([
    prisma.order.count({ where: { userId: id } }),
    prisma.order.aggregate({ where: { userId: id, paymentStatus: "PAID" }, _sum: { total: true } }),
    prisma.order.findFirst({ where: { userId: id }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
  ]);

  return {
    ...sanitizeUser(user),
    totalOrders,
    totalSpent: paidOrdersAgg._sum.total?.toNumber() ?? 0,
    lastOrderAt: lastOrder?.createdAt ?? null,
  };
}

export async function updateCustomerRole(id: string, role: "CUSTOMER" | "ADMIN" | "SUPERADMIN"): Promise<CustomerListItem> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError("Customer not found");
  }

  const updated = await prisma.user.update({ where: { id }, data: { role } });
  return sanitizeUser(updated);
}
