import type { Order, OrderItem } from "@prisma/client";

export type OrderWithItems = Order & {
  items: OrderItem[];
};

export interface OrderItemResponse {
  id: string;
  productId: string;
  variantId: string | null;
  productName: string;
  variantName: string | null;
  sku: string;
  thumbnailUrl: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderItemResponse[];
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  codSurcharge: number;
  total: number;
  couponCode: string | null;
  status: Order["status"];
  paymentMethod: Order["paymentMethod"];
  paymentStatus: Order["paymentStatus"];
  shippingMethod: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  area: string;
  postalCode: string;
  address: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}
