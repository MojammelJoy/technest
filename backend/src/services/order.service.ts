import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { computeSubtotal, computeCheckoutTotals } from "@utils/computeTotals";
import { resolveCouponDiscount } from "@services/coupon.service";
import { generateOrderNumber } from "@utils/orderNumber";
import { toOrderResponse } from "@utils/orderMapper";
import { getPaginationArgs, buildPaginationMeta, type PaginationMeta } from "@utils/pagination";
import { createNotification } from "@services/notification.service";
import { BadRequestError, ForbiddenError, NotFoundError } from "@utils/AppError";
import type { OrderResponse } from "@/types/order.types";
import type { CreateOrderInput, OrderQueryInput, AdminOrderQueryInput } from "@validators/order.validator";

export const ORDER_INCLUDE = { items: true } satisfies Prisma.OrderInclude;

/* Shared by the customer's own history and the admin listing — only the
   extra clause (scope to one user vs. free-text search) differs. */
function buildOrderWhere(
  query: OrderQueryInput,
  extra?: Prisma.OrderWhereInput
): Prisma.OrderWhereInput {
  return {
    ...(extra ?? {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {}),
    ...(query.dateFrom || query.dateTo
      ? {
          createdAt: {
            ...(query.dateFrom ? { gte: query.dateFrom } : {}),
            ...(query.dateTo ? { lte: query.dateTo } : {}),
          },
        }
      : {}),
  };
}

export async function createOrder(userId: string, input: CreateOrderInput): Promise<OrderResponse> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true, variant: true } } },
  });

  if (!cart || cart.items.length === 0) {
    throw new BadRequestError("Your cart is empty");
  }

  for (const item of cart.items) {
    if (item.product.status !== "PUBLISHED") {
      throw new BadRequestError(`"${item.product.name}" is no longer available`);
    }
  }

  const pricedItems = cart.items.map((item) => ({
    price: (item.variant ? item.variant.price : item.product.price).toNumber(),
    compareAtPrice: null,
    quantity: item.quantity,
  }));
  const subtotal = computeSubtotal(pricedItems);

  const { discountAmount, error: couponError, couponId } = await resolveCouponDiscount(cart.couponCode, subtotal);
  if (couponError) {
    /* The coupon was valid when applied but no longer qualifies (e.g.
       the cart shrank below its minimum subtotal) — surface that rather
       than silently dropping the discount the customer expects. */
    throw new BadRequestError(couponError);
  }

  const totals = computeCheckoutTotals({
    subtotal,
    discountAmount,
    shippingMethod: input.shippingMethod,
    paymentMethod: input.paymentMethod,
  });

  const orderNumber = generateOrderNumber();

  const order = await prisma.$transaction(async (tx) => {
    /* Atomic "check stock and decrement in one statement" per item —
       `updateMany`'s WHERE clause is re-evaluated against the row's
       CURRENT state under the transaction's row lock, so two concurrent
       checkouts racing for the last unit can't both succeed. A count of
       0 means the stock condition failed, and throwing here rolls back
       every change made so far in this transaction (including stock
       already decremented for earlier items in this same order). */
    for (const item of cart.items) {
      if (item.variantId) {
        const result = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (result.count === 0) {
          throw new BadRequestError(`Insufficient stock for "${item.product.name}"`);
        }
        await tx.product.update({ where: { id: item.productId }, data: { soldCount: { increment: item.quantity } } });
      } else {
        const result = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
        });
        if (result.count === 0) {
          throw new BadRequestError(`Insufficient stock for "${item.product.name}"`);
        }
      }
    }

    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        userId,
        subtotal,
        discountAmount,
        shippingAmount: totals.shippingAmount,
        taxAmount: totals.taxAmount,
        codSurcharge: totals.codSurcharge,
        total: totals.total,
        couponCode: cart.couponCode,
        paymentMethod: input.paymentMethod,
        shippingMethod: input.shippingMethod,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        country: input.country,
        city: input.city,
        area: input.area,
        postalCode: input.postalCode,
        address: input.address,
        notes: input.notes,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productName: item.product.name,
            variantName: item.variant?.name,
            sku: item.variant?.sku ?? item.product.sku,
            thumbnailUrl: item.variant?.image ?? item.product.thumbnailUrl,
            price: item.variant ? item.variant.price : item.product.price,
            quantity: item.quantity,
          })),
        },
      },
      include: ORDER_INCLUDE,
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({ where: { id: cart.id }, data: { couponCode: null } });

    /* Counted as "used" only now that the order is actually placed, not
       when it was merely applied to a cart that might be abandoned —
       and done inside the same transaction so a failed checkout can't
       burn a use of a limited coupon. */
    if (couponId) {
      await tx.coupon.update({ where: { id: couponId }, data: { usageCount: { increment: 1 } } });
    }

    return createdOrder;
  });

  return toOrderResponse(order);
}

export async function listUserOrders(
  userId: string,
  query: OrderQueryInput
): Promise<{ orders: OrderResponse[]; meta: PaginationMeta }> {
  const where = buildOrderWhere(query, { userId });
  const { skip, take } = getPaginationArgs(query);

  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, include: ORDER_INCLUDE, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.order.count({ where }),
  ]);

  return { orders: orders.map(toOrderResponse), meta: buildPaginationMeta(query, total) };
}

export async function listAllOrders(
  query: AdminOrderQueryInput
): Promise<{ orders: OrderResponse[]; meta: PaginationMeta }> {
  const where = buildOrderWhere(
    query,
    query.q
      ? {
          OR: [
            { orderNumber: { contains: query.q, mode: "insensitive" } },
            { email: { contains: query.q, mode: "insensitive" } },
            { firstName: { contains: query.q, mode: "insensitive" } },
            { lastName: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : undefined
  );
  const { skip, take } = getPaginationArgs(query);

  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, include: ORDER_INCLUDE, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.order.count({ where }),
  ]);

  return { orders: orders.map(toOrderResponse), meta: buildPaginationMeta(query, total) };
}

export async function getOrderById(
  requesterId: string,
  isAdmin: boolean,
  orderId: string
): Promise<OrderResponse> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: ORDER_INCLUDE });
  if (!order) {
    throw new NotFoundError("Order not found");
  }
  if (!isAdmin && order.userId !== requesterId) {
    throw new ForbiddenError("You do not have access to this order");
  }
  return toOrderResponse(order);
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUND_REQUESTED: "Refund Requested",
  REFUNDED: "Refunded",
  FAILED: "Failed",
};

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderResponse> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new NotFoundError("Order not found");
  }

  const updated = await prisma.order.update({ where: { id: orderId }, data: { status }, include: ORDER_INCLUDE });

  await createNotification(order.userId, {
    type: "ORDER_STATUS",
    title: `Order ${order.orderNumber} — ${STATUS_LABELS[status]}`,
    message: `Your order status has been updated to ${STATUS_LABELS[status]}.`,
    link: `/account/orders/${order.id}`,
  });

  return toOrderResponse(updated);
}
