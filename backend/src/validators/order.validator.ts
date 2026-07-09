import { z } from "zod";
import { paginationQuerySchema } from "@validators/common.validator";
import { SHIPPING_OPTIONS, type ShippingMethodId } from "@config/constants";

const shippingMethodIds = SHIPPING_OPTIONS.map((option) => option.id) as [ShippingMethodId, ...ShippingMethodId[]];
const orderStatusValues = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "REFUND_REQUESTED",
  "REFUNDED",
  "FAILED",
] as const;

export const createOrderSchema = z.object({
  firstName: z.string().min(2, "First name is required").max(50).trim(),
  lastName: z.string().min(2, "Last name is required").max(50).trim(),
  email: z.string().email("Please enter a valid email address").toLowerCase().trim(),
  phone: z.string().min(7, "Phone number is required").max(20).trim(),
  country: z.string().min(2, "Country is required").max(100).trim(),
  city: z.string().min(2, "City is required").max(100).trim(),
  area: z.string().min(2, "Area is required").max(100).trim(),
  postalCode: z.string().min(3, "Postal code is required").max(20).trim(),
  address: z.string().min(8, "Full address is required").max(200).trim(),
  notes: z.string().max(500).optional(),
  shippingMethod: z.enum(shippingMethodIds),
  paymentMethod: z.enum(["COD", "STRIPE", "SSLCOMMERZ"]),
});

const orderQueryBaseSchema = paginationQuerySchema.extend({
  status: z.enum(orderStatusValues).optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED", "PARTIALLY_REFUNDED"]).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export const orderQuerySchema = orderQueryBaseSchema;

/* Adds free-text search (order number or customer name/email) on top of
   the filters a customer's own order history already supports — search
   only makes sense once you're looking across every customer's orders. */
export const adminOrderQuerySchema = orderQueryBaseSchema.extend({
  q: z.string().max(200).trim().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(orderStatusValues),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderQueryInput = z.infer<typeof orderQuerySchema>;
export type AdminOrderQueryInput = z.infer<typeof adminOrderQuerySchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
