import type { OrderItem } from "@prisma/client";
import type { OrderWithItems, OrderResponse, OrderItemResponse } from "@/types/order.types";

function toOrderItemResponse(item: OrderItem): OrderItemResponse {
  const price = item.price.toNumber();
  return {
    id: item.id,
    productId: item.productId,
    variantId: item.variantId,
    productName: item.productName,
    variantName: item.variantName,
    sku: item.sku,
    thumbnailUrl: item.thumbnailUrl,
    price,
    quantity: item.quantity,
    lineTotal: price * item.quantity,
  };
}

export function toOrderResponse(order: OrderWithItems): OrderResponse {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    items: order.items.map(toOrderItemResponse),
    subtotal: order.subtotal.toNumber(),
    discountAmount: order.discountAmount.toNumber(),
    shippingAmount: order.shippingAmount.toNumber(),
    taxAmount: order.taxAmount.toNumber(),
    codSurcharge: order.codSurcharge.toNumber(),
    total: order.total.toNumber(),
    couponCode: order.couponCode,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    shippingMethod: order.shippingMethod,
    firstName: order.firstName,
    lastName: order.lastName,
    email: order.email,
    phone: order.phone,
    country: order.country,
    city: order.city,
    area: order.area,
    postalCode: order.postalCode,
    address: order.address,
    notes: order.notes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}
