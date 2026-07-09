import { getKey, postKey, patchKey } from "@/services/axiosInstance";
import { mockOrderApi } from "@/data";
import { env } from "@/config/env";
import type { Order, OrderStatus, CartItem, Currency } from "@/types";
import type { CheckoutInput } from "@/lib/validators";

const ENDPOINT = "/orders";

/** Frontend uses a generic "card"/"mobile" pair; the backend's payment
 * gateways are named explicitly (Stripe for cards, SSLCommerz for
 * mobile banking / local payment methods in Bangladesh). */
function toBackendPaymentMethod(method: CheckoutInput["paymentMethod"]): "COD" | "STRIPE" | "SSLCOMMERZ" {
  if (method === "card") return "STRIPE";
  if (method === "mobile") return "SSLCOMMERZ";
  return "COD";
}

export interface CreateOrderPayload {
  formData: CheckoutInput;
  shippingMethod: string;
  items: CartItem[];
  totals: {
    subtotal: Currency;
    discount: Currency;
    couponCode?: string;
    couponDiscount: Currency;
    shippingCost: Currency;
    tax: Currency;
    total: Currency;
  };
  /** Only used to build the mock Order record — the real backend infers
   * the current user from the authenticated session instead. */
  userId: string;
  customer: { id: string; displayName: string; email: string };
}

const CANCELLABLE_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing"];

export const orderService = {
  /** The current user's own order history. */
  async getMyOrders(userId: string): Promise<Order[]> {
    if (env.USE_MOCK_DATA) return mockOrderApi.getByUser(userId);
    return getKey<Order[]>(ENDPOINT, "orders");
  },

  async getById(id: string): Promise<Order> {
    if (env.USE_MOCK_DATA) return mockOrderApi.getById(id);
    return getKey<Order>(`${ENDPOINT}/${id}`, "order");
  },

  async create(payload: CreateOrderPayload): Promise<Order> {
    if (env.USE_MOCK_DATA) return mockOrderApi.create(payload);

    const { formData, shippingMethod } = payload;
    return postKey<Order>(ENDPOINT, "order", {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      country: formData.country,
      city: formData.city,
      area: formData.area,
      postalCode: formData.postalCode,
      address: formData.address,
      notes: formData.notes,
      shippingMethod,
      paymentMethod: toBackendPaymentMethod(formData.paymentMethod),
    });
  },

  /** Customers can only cancel while an order hasn't shipped yet — the
   * real backend has no customer-facing cancel endpoint at all today
   * (its only status-change route is admin-only), so this stays
   * mock-only until that's added. */
  async cancel(id: string, reason?: string): Promise<Order> {
    if (env.USE_MOCK_DATA) return mockOrderApi.cancel(id, reason);
    throw new Error("Order cancellation isn't available yet. Please contact support.");
  },

  isCancellable(status: OrderStatus): boolean {
    return CANCELLABLE_STATUSES.includes(status);
  },

  /* ── Admin ── */
  async getAllForAdmin(params?: Record<string, unknown>): Promise<Order[]> {
    if (env.USE_MOCK_DATA) return mockOrderApi.getAllForAdmin();
    return getKey<Order[]>(`${ENDPOINT}/admin`, "orders", params);
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    if (env.USE_MOCK_DATA) return mockOrderApi.updateStatus(id, status);
    const backendStatus = status.toUpperCase();
    return patchKey<Order>(`${ENDPOINT}/${id}/status`, "order", { status: backendStatus });
  },
};
