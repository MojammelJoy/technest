import type { Order, OrderListItem } from "@/types";

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=80&h=80&fit=crop&q=80`;

/* ── Shared address ── */
const SARAH_HOME = {
  id: "addr-03a",
  label: "Home",
  firstName: "Sarah",
  lastName: "Johnson",
  street: "245 West 34th Street, Apt 8B",
  city: "New York",
  state: "NY",
  postalCode: "10001",
  country: "United States",
  phone: "+1 (212) 555-0103",
  isDefault: true,
};

const DEMO_HOME = {
  id: "addr-demo",
  label: "Home",
  firstName: "Alex",
  lastName: "Demo",
  street: "123 Tech Street",
  city: "San Francisco",
  state: "CA",
  postalCode: "94102",
  country: "United States",
  phone: "+1 (555) 000-0000",
  isDefault: true,
};

export const orders: Order[] = [
  /* ════════════════════════════════════
     Order 1 — Delivered, demo user
  ════════════════════════════════════ */
  {
    id: "ord-001",
    orderNumber: "TN-2024-001847",
    userId: "user-demo",
    customer: { id: "user-demo", displayName: "Alex Demo", email: "demo@technest.com" },
    status: "delivered",
    paymentStatus: "paid",
    paymentMethod: "card",
    shippingMethod: "express",
    items: [
      {
        id: "oi-001-1",
        productId: "prod-001",
        productName: "iPhone 15 Pro Max",
        productSlug: "apple-iphone-15-pro-max",
        productImage: img("1592899677977-9c10ca588bbd"),
        variantId: "v-001-1",
        variantName: "256GB — Black Titanium",
        sku: "APL-IP15PM-256-BTN",
        quantity: 1,
        unitPrice: 1199.00,
        totalPrice: 1199.00,
      },
      {
        id: "oi-001-2",
        productId: "prod-010",
        productName: "Apple AirPods Pro (2nd Gen)",
        productSlug: "apple-airpods-pro-2nd-gen",
        productImage: img("1603351154351-b5ca5f88c41e"),
        sku: "APL-APP2-USB",
        quantity: 1,
        unitPrice: 249.00,
        totalPrice: 249.00,
      },
    ],
    shippingAddress: DEMO_HOME,
    billingAddress: DEMO_HOME,
    subtotal: 1448.00,
    discount: 150.00,
    couponCode: "TECH10",
    couponDiscount: 144.80,
    shippingCost: 12.99,
    tax: 104.25,
    total: 1270.44,
    trackingNumber: "1Z999AA10123456784",
    estimatedDelivery: "2024-02-10T18:00:00Z",
    deliveredAt: "2024-02-09T14:32:00Z",
    timeline: [
      { status: "pending",          timestamp: "2024-02-04T10:15:00Z", note: "Order placed successfully" },
      { status: "confirmed",        timestamp: "2024-02-04T10:18:00Z", note: "Payment confirmed" },
      { status: "processing",       timestamp: "2024-02-04T11:00:00Z", note: "Preparing your order" },
      { status: "shipped",          timestamp: "2024-02-05T09:30:00Z", note: "Handed to FedEx Express", updatedBy: "warehouse-team" },
      { status: "out_for_delivery", timestamp: "2024-02-09T08:45:00Z", note: "Out for delivery today" },
      { status: "delivered",        timestamp: "2024-02-09T14:32:00Z", note: "Delivered — left with concierge" },
    ],
    createdAt: "2024-02-04T10:15:00Z",
    updatedAt: "2024-02-09T14:32:00Z",
  },

  /* ════════════════════════════════════
     Order 2 — Shipped, demo user
  ════════════════════════════════════ */
  {
    id: "ord-002",
    orderNumber: "TN-2024-002341",
    userId: "user-demo",
    customer: { id: "user-demo", displayName: "Alex Demo", email: "demo@technest.com" },
    status: "shipped",
    paymentStatus: "paid",
    paymentMethod: "card",
    shippingMethod: "standard",
    items: [
      {
        id: "oi-002-1",
        productId: "prod-008",
        productName: "Sony WH-1000XM5",
        productSlug: "sony-wh-1000xm5",
        productImage: img("1505740420928-5e560c06d30e"),
        variantId: "v-008-1",
        variantName: "Midnight Black",
        sku: "SNY-WH1000XM5-BLK",
        quantity: 1,
        unitPrice: 349.99,
        totalPrice: 349.99,
      },
    ],
    shippingAddress: DEMO_HOME,
    billingAddress: DEMO_HOME,
    subtotal: 399.99,
    discount: 50.00,
    couponDiscount: 0,
    shippingCost: 5.99,
    tax: 28.00,
    total: 383.98,
    trackingNumber: "9400111899223397607266",
    estimatedDelivery: "2024-02-28T18:00:00Z",
    timeline: [
      { status: "pending",    timestamp: "2024-02-21T16:40:00Z", note: "Order placed" },
      { status: "confirmed",  timestamp: "2024-02-21T16:42:00Z", note: "Payment confirmed" },
      { status: "processing", timestamp: "2024-02-22T09:00:00Z", note: "Being picked and packed" },
      { status: "shipped",    timestamp: "2024-02-23T11:15:00Z", note: "Dispatched via USPS Priority Mail" },
    ],
    createdAt: "2024-02-21T16:40:00Z",
    updatedAt: "2024-02-23T11:15:00Z",
  },

  /* ════════════════════════════════════
     Order 3 — Processing, demo user
  ════════════════════════════════════ */
  {
    id: "ord-003",
    orderNumber: "TN-2024-003122",
    userId: "user-demo",
    customer: { id: "user-demo", displayName: "Alex Demo", email: "demo@technest.com" },
    status: "processing",
    paymentStatus: "paid",
    paymentMethod: "paypal",
    shippingMethod: "express",
    items: [
      {
        id: "oi-003-1",
        productId: "prod-021",
        productName: "Samsung 990 Pro 2TB NVMe SSD",
        productSlug: "samsung-990-pro-2tb-nvme",
        productImage: img("1601737487795-dab272f52420"),
        variantId: "v-021-2",
        variantName: "2TB",
        sku: "SAM-990PRO-2TB",
        quantity: 2,
        unitPrice: 179.99,
        totalPrice: 359.98,
      },
      {
        id: "oi-003-2",
        productId: "prod-016",
        productName: "Logitech G Pro X Superlight 2",
        productSlug: "logitech-g-pro-x-superlight-2",
        productImage: img("1625842268584-a8acce1ddc29"),
        variantId: "v-016-1",
        variantName: "White",
        sku: "LGT-GPXSL2-WHT",
        quantity: 1,
        unitPrice: 159.99,
        totalPrice: 159.99,
      },
    ],
    shippingAddress: DEMO_HOME,
    billingAddress: DEMO_HOME,
    subtotal: 559.97,
    discount: 50.00,
    couponDiscount: 0,
    shippingCost: 0,
    tax: 40.32,
    total: 550.29,
    estimatedDelivery: "2024-03-08T18:00:00Z",
    timeline: [
      { status: "pending",    timestamp: "2024-03-03T14:22:00Z", note: "Order placed" },
      { status: "confirmed",  timestamp: "2024-03-03T14:25:00Z", note: "PayPal payment confirmed" },
      { status: "processing", timestamp: "2024-03-03T15:00:00Z", note: "Items being prepared" },
    ],
    createdAt: "2024-03-03T14:22:00Z",
    updatedAt: "2024-03-03T15:00:00Z",
  },

  /* ════════════════════════════════════
     Order 4 — Delivered, Sarah Johnson
  ════════════════════════════════════ */
  {
    id: "ord-004",
    orderNumber: "TN-2024-000912",
    userId: "user-03",
    customer: { id: "user-03", displayName: "Sarah Johnson", email: "sarah.johnson@example.com" },
    status: "delivered",
    paymentStatus: "paid",
    paymentMethod: "card",
    shippingMethod: "express",
    items: [
      {
        id: "oi-004-1",
        productId: "prod-005",
        productName: 'MacBook Pro 16" M3 Max',
        productSlug: "apple-macbook-pro-16-m3-max",
        productImage: img("1517336714731-489689fd1ca8"),
        variantId: "v-005-1",
        variantName: "36GB RAM / 1TB — Space Black",
        sku: "APL-MBP16-M3MAX-36-1TB-BLK",
        quantity: 1,
        unitPrice: 3499.00,
        totalPrice: 3499.00,
      },
    ],
    shippingAddress: SARAH_HOME,
    billingAddress: SARAH_HOME,
    subtotal: 3499.00,
    discount: 500.00,
    couponCode: "SAVE50",
    couponDiscount: 50.00,
    shippingCost: 0,
    tax: 251.93,
    total: 3200.93,
    trackingNumber: "1ZA208W40397233910",
    deliveredAt: "2023-12-22T11:00:00Z",
    timeline: [
      { status: "pending",          timestamp: "2023-12-18T09:00:00Z", note: "Order placed" },
      { status: "confirmed",        timestamp: "2023-12-18T09:05:00Z", note: "Payment confirmed" },
      { status: "processing",       timestamp: "2023-12-18T10:00:00Z", note: "Building your custom configuration" },
      { status: "shipped",          timestamp: "2023-12-20T14:00:00Z", note: "Shipped via UPS Next Day Air" },
      { status: "out_for_delivery", timestamp: "2023-12-22T08:30:00Z", note: "With delivery driver" },
      { status: "delivered",        timestamp: "2023-12-22T11:00:00Z", note: "Delivered — signature obtained" },
    ],
    createdAt: "2023-12-18T09:00:00Z",
    updatedAt: "2023-12-22T11:00:00Z",
  },

  /* ════════════════════════════════════
     Order 5 — Refunded, demo user
  ════════════════════════════════════ */
  {
    id: "ord-005",
    orderNumber: "TN-2024-001203",
    userId: "user-demo",
    customer: { id: "user-demo", displayName: "Alex Demo", email: "demo@technest.com" },
    status: "refunded",
    paymentStatus: "refunded",
    paymentMethod: "card",
    shippingMethod: "standard",
    items: [
      {
        id: "oi-005-1",
        productId: "prod-015",
        productName: "Razer BlackWidow V4 Pro",
        productSlug: "razer-blackwidow-v4-pro",
        productImage: img("1587829741301-dc798b83add3"),
        variantId: "v-015-1",
        variantName: "Black — Yellow Linear",
        sku: "RZR-BW4P-BLK-YEL",
        quantity: 1,
        unitPrice: 229.99,
        totalPrice: 229.99,
      },
    ],
    shippingAddress: DEMO_HOME,
    billingAddress: DEMO_HOME,
    subtotal: 249.99,
    discount: 20.00,
    couponDiscount: 0,
    shippingCost: 5.99,
    tax: 16.56,
    total: 252.54,
    notes: "Customer returned — received wrong switch type",
    refundedAt: "2024-01-28T09:00:00Z",
    timeline: [
      { status: "pending",    timestamp: "2024-01-15T12:00:00Z", note: "Order placed" },
      { status: "confirmed",  timestamp: "2024-01-15T12:03:00Z", note: "Payment confirmed" },
      { status: "processing", timestamp: "2024-01-15T13:00:00Z" },
      { status: "shipped",    timestamp: "2024-01-16T10:00:00Z", note: "Dispatched" },
      { status: "delivered",  timestamp: "2024-01-18T15:00:00Z" },
      { status: "refund_requested", timestamp: "2024-01-20T09:00:00Z", note: "Customer requested return" },
      { status: "refunded",   timestamp: "2024-01-28T09:00:00Z", note: "Full refund processed to original payment method" },
    ],
    createdAt: "2024-01-15T12:00:00Z",
    updatedAt: "2024-01-28T09:00:00Z",
  },

  /* ════════════════════════════════════
     Order 6 — Confirmed, Michael Chen
  ════════════════════════════════════ */
  {
    id: "ord-006",
    orderNumber: "TN-2024-003567",
    userId: "user-04",
    customer: { id: "user-04", displayName: "Michael Chen", email: "michael.chen@example.com" },
    status: "confirmed",
    paymentStatus: "paid",
    paymentMethod: "card",
    shippingMethod: "overnight",
    items: [
      {
        id: "oi-006-1",
        productId: "prod-007",
        productName: "ASUS ROG Zephyrus G16",
        productSlug: "asus-rog-zephyrus-g16",
        productImage: img("1593642632315-5003c9c48e68"),
        variantId: "v-007-1",
        variantName: "32GB / 1TB — Eclipse Gray",
        sku: "ASU-ROGZG16-R9-32-1TB-GRY",
        quantity: 1,
        unitPrice: 2799.00,
        totalPrice: 2799.00,
      },
    ],
    shippingAddress: {
      id: "addr-04a",
      label: "Home",
      firstName: "Michael",
      lastName: "Chen",
      street: "1234 California Street",
      city: "San Francisco",
      state: "CA",
      postalCode: "94109",
      country: "United States",
      phone: "+1 (415) 555-0104",
      isDefault: true,
    },
    billingAddress: {
      id: "addr-04a",
      label: "Home",
      firstName: "Michael",
      lastName: "Chen",
      street: "1234 California Street",
      city: "San Francisco",
      state: "CA",
      postalCode: "94109",
      country: "United States",
      phone: "+1 (415) 555-0104",
      isDefault: true,
    },
    subtotal: 3199.00,
    discount: 400.00,
    couponDiscount: 0,
    shippingCost: 24.99,
    tax: 201.53,
    total: 3025.52,
    estimatedDelivery: "2024-03-06T18:00:00Z",
    timeline: [
      { status: "pending",   timestamp: "2024-03-05T11:30:00Z", note: "Order placed" },
      { status: "confirmed", timestamp: "2024-03-05T11:33:00Z", note: "Payment confirmed" },
    ],
    createdAt: "2024-03-05T11:30:00Z",
    updatedAt: "2024-03-05T11:33:00Z",
  },

  /* ════════════════════════════════════
     Order 7 — Pending, demo user (most recent)
  ════════════════════════════════════ */
  {
    id: "ord-007",
    orderNumber: "TN-2024-004001",
    userId: "user-demo",
    customer: { id: "user-demo", displayName: "Alex Demo", email: "demo@technest.com" },
    status: "pending",
    paymentStatus: "pending",
    paymentMethod: "card",
    shippingMethod: "express",
    items: [
      {
        id: "oi-007-1",
        productId: "prod-013",
        productName: "Apple Watch Ultra 2",
        productSlug: "apple-watch-ultra-2",
        productImage: img("1523275335684-37898b6baf30"),
        variantId: "v-013-1",
        variantName: "Natural Titanium — Orange Alpine Loop",
        sku: "APL-AWU2-49-TIT-ORN",
        quantity: 1,
        unitPrice: 799.00,
        totalPrice: 799.00,
      },
      {
        id: "oi-007-2",
        productId: "prod-030",
        productName: "Sony WF-1000XM5",
        productSlug: "sony-wf-1000xm5",
        productImage: img("1606220945770-b5b6a2887b58"),
        variantId: "v-030-1",
        variantName: "Silver",
        sku: "SNY-WF1000XM5-SIL",
        quantity: 1,
        unitPrice: 279.99,
        totalPrice: 279.99,
      },
    ],
    shippingAddress: DEMO_HOME,
    billingAddress: DEMO_HOME,
    subtotal: 1128.99,
    discount: 50.00,
    couponDiscount: 112.90,
    shippingCost: 12.99,
    tax: 73.37,
    total: 1052.45,
    estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    timeline: [
      { status: "pending", timestamp: new Date().toISOString(), note: "Awaiting payment confirmation" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/* ── Lightweight list items (for tables) ── */
export const orderListItems: OrderListItem[] = orders.map((o) => ({
  id: o.id,
  orderNumber: o.orderNumber,
  status: o.status,
  paymentStatus: o.paymentStatus,
  itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
  total: o.total,
  items: o.items.map((i) => ({
    productName: i.productName,
    productImage: i.productImage,
    quantity: i.quantity,
  })),
  createdAt: o.createdAt,
  updatedAt: o.updatedAt,
}));

/* ── Helpers ── */
export const getOrderById        = (id: string) => orders.find((o) => o.id === id);
export const getOrderByNumber    = (num: string) => orders.find((o) => o.orderNumber === num);
export const getOrdersByUser     = (userId: string) => orders.filter((o) => o.userId === userId);
export const getOrdersByStatus   = (status: string) => orders.filter((o) => o.status === status);

/** Recent orders for admin dashboard */
export const getRecentOrders = (limit = 5) =>
  [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
