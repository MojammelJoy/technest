/* ──────────────────────────────────────────────────────────
   TechNest Mock Data Layer — Central Export
   All data queries, filters, and helpers are here.
────────────────────────────────────────────────────────── */

/* ── Re-export raw data ── */
export { categories, getCategoryById, getCategoryBySlug } from "./categories";
export { brands, getBrandById, getBrandBySlug, getFeaturedBrands } from "./brands";
export {
  products,
  getProductById, getProductBySlug,
  getFeaturedProducts, getBestSellers,
  getNewArrivals, getOnSaleProducts, getFlashSaleProducts,
  getProductsByCategory, getProductsByBrand,
  getRelatedProducts, searchProducts,
} from "./products";
export {
  reviews,
  getReviewsByProduct, getReviewRatingBreakdown,
} from "./reviews";
export {
  users,
  getUserById, getUserByEmail,
  getCustomers, getAdmins,
  DEMO_ACCOUNTS,
} from "./users";
export {
  orders, orderListItems,
  getOrderById, getOrderByNumber,
  getOrdersByUser, getOrdersByStatus, getRecentOrders,
} from "./orders";
export {
  dashboardStats, monthlySalesData, weeklySalesData,
  topProducts, topCategories,
  orderStatusBreakdown, revenueByCategory,
  trafficSources, recentActivity, statsCards,
} from "./dashboard";

/* ── Async mock API — mirrors real API contract ── */
import { sleep } from "@/lib/utils";
import { products as allProducts } from "./products";
import { categories as allCategories } from "./categories";
import { brands as allBrands } from "./brands";
import { reviews as allReviews } from "./reviews";
import { orders as allOrders } from "./orders";
import type { SearchFilters, PaginatedResponse, ProductSummary, Order, OrderStatus, CartItem } from "@/types";

const LATENCY = { min: 200, max: 500 };
const delay = () => sleep(Math.floor(Math.random() * (LATENCY.max - LATENCY.min)) + LATENCY.min);

/* ── Product API ── */
export const mockProductApi = {
  async getAll(filters: SearchFilters = {}): Promise<PaginatedResponse<ProductSummary>> {
    await delay();
    let result = [...allProducts];

    if (filters.query) {
      const q = filters.query.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.name.toLowerCase().includes(q)) ||
          p.category.name.toLowerCase().includes(q)
      );
    }

    if (filters.categoryId) result = result.filter((p) => p.categoryId === filters.categoryId);

    if (filters.brandIds?.length) {
      result = result.filter((p) => filters.brandIds!.includes(p.brandId));
    }

    if (filters.minPrice !== undefined) result = result.filter((p) => p.price >= filters.minPrice!);
    if (filters.maxPrice !== undefined) result = result.filter((p) => p.price <= filters.maxPrice!);
    if (filters.rating   !== undefined) result = result.filter((p) => p.rating >= filters.rating!);
    if (filters.inStock)     result = result.filter((p) => p.stock > 0);
    if (filters.isNew)       result = result.filter((p) => p.isNew);
    if (filters.isFeatured)  result = result.filter((p) => p.isFeatured);
    if (filters.isBestseller) result = result.filter((p) => p.isBestseller);
    if (filters.isOnSale)    result = result.filter((p) => p.isOnSale);

    /* ── Sorting ── */
    const sort = filters.sortBy ?? "relevance";
    const sorted = [...result].sort((a, b) => {
      switch (sort) {
        case "price_asc":  return a.price - b.price;
        case "price_desc": return b.price - a.price;
        case "rating":     return b.rating - a.rating;
        case "newest":     return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "bestseller": return b.soldCount - a.soldCount;
        case "name_asc":   return a.name.localeCompare(b.name);
        /* "relevance" (the default) has no real relevance signal in mock
           data — newest-first is the least-surprising fallback, and
           crucially it's an actual transitive ordering (the old
           `b.isFeatured ? 1 : -1` never consulted `a`, so it wasn't a
           valid comparator at all — non-transitive comparators produce
           unpredictable, effectively-random orderings, which is exactly
           why a freshly created product could vanish off the first page
           of results despite being in the returned data). */
        default:           return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    /* ── Pagination ── */
    const page  = filters.page  ?? 1;
    const limit = filters.limit ?? 12;
    const total = sorted.length;
    const start = (page - 1) * limit;
    const data  = sorted.slice(start, start + limit);

    return {
      data: data as ProductSummary[],
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: start + limit < total,
        hasPrev: page > 1,
      },
    };
  },

  async getBySlug(slug: string) {
    await delay();
    const product = allProducts.find((p) => p.slug === slug);
    if (!product) throw new Error(`Product not found: ${slug}`);
    return product;
  },

  async getFeatured(limit = 8) {
    await delay();
    return allProducts.filter((p) => p.isFeatured).slice(0, limit) as ProductSummary[];
  },

  async getBestsellers(limit = 8) {
    await delay();
    return allProducts
      .filter((p) => p.isBestseller)
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, limit) as ProductSummary[];
  },

  async getNewArrivals(limit = 8) {
    await delay();
    return allProducts.filter((p) => p.isNew).slice(0, limit) as ProductSummary[];
  },

  async getFlashSale(limit = 6) {
    await delay();
    return allProducts
      .filter((p) => p.isOnSale && (p.discountPercent ?? 0) >= 15)
      .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
      .slice(0, limit) as ProductSummary[];
  },

  async getRelated(productId: string, limit = 6) {
    await delay();
    const product = allProducts.find((p) => p.id === productId);
    if (!product) return [] as ProductSummary[];
    return allProducts
      .filter((p) => p.id !== productId && p.categoryId === product.categoryId)
      .slice(0, limit) as ProductSummary[];
  },

  async search(query: string) {
    await delay();
    const q = query.toLowerCase();
    return allProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.name.toLowerCase().includes(q))
      )
      .slice(0, 10) as ProductSummary[];
  },
};

/* ── Category API ── */
export const mockCategoryApi = {
  async getAll() {
    await delay();
    return allCategories;
  },
  async getBySlug(slug: string) {
    await delay();
    const cat = allCategories.find((c) => c.slug === slug);
    if (!cat) throw new Error(`Category not found: ${slug}`);
    return cat;
  },
};

/* ── Brand API ── */
export const mockBrandApi = {
  async getAll() {
    await delay();
    return allBrands;
  },
  async getBySlug(slug: string) {
    await delay();
    const brand = allBrands.find((b) => b.slug === slug);
    if (!brand) throw new Error(`Brand not found: ${slug}`);
    return brand;
  },
};

/* ── Review API ── */
export const mockReviewApi = {
  async getByProduct(productId: string) {
    await delay();
    return allReviews.filter((r) => r.productId === productId && r.status === "approved");
  },
};

/* ── Order API ── */
const CANCELLABLE_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing"];

interface MockCreateOrderParams {
  formData: {
    firstName: string; lastName: string; email: string; phone: string;
    country: string; city: string; area: string; postalCode: string;
    address: string; notes?: string; paymentMethod: "cod" | "card" | "mobile";
  };
  shippingMethod: string;
  items: CartItem[];
  totals: {
    subtotal: number; discount: number; couponCode?: string;
    couponDiscount: number; shippingCost: number; tax: number; total: number;
  };
  userId: string;
  customer: { id: string; displayName: string; email: string };
}

export const mockOrderApi = {
  async getByUser(userId: string) {
    await delay();
    return allOrders.filter((o) => o.userId === userId);
  },
  async getById(id: string) {
    await delay();
    const order = allOrders.find((o) => o.id === id);
    if (!order) throw new Error(`Order not found: ${id}`);
    return order;
  },
  async getAllForAdmin() {
    await delay();
    return allOrders;
  },
  async create(params: MockCreateOrderParams): Promise<Order> {
    await delay();
    const now = new Date().toISOString();
    const { formData, shippingMethod, items, totals } = params;
    const paymentMethodMap: Record<typeof formData.paymentMethod, Order["paymentMethod"]> = {
      cod: "cash_on_delivery",
      card: "card",
      mobile: "wallet",
    };
    const address = {
      id: `addr-${Date.now()}`,
      label: "Shipping",
      firstName: formData.firstName,
      lastName: formData.lastName,
      street: formData.address,
      city: formData.city,
      state: formData.area,
      postalCode: formData.postalCode,
      country: formData.country,
      phone: formData.phone,
      isDefault: false,
    };
    const order: Order = {
      id: `order-${Date.now()}`,
      orderNumber: `TN-${Date.now().toString().slice(-8)}`,
      userId: params.userId,
      customer: params.customer,
      status: "pending",
      paymentStatus: formData.paymentMethod === "cod" ? "pending" : "paid",
      paymentMethod: paymentMethodMap[formData.paymentMethod],
      shippingMethod: shippingMethod as Order["shippingMethod"],
      items: items.map((item, i) => ({
        id: `oi-${Date.now()}-${i}`,
        productId: item.productId,
        productName: item.product.name,
        productSlug: item.product.slug,
        productImage: item.product.thumbnailUrl,
        variantId: item.variantId,
        variantName: item.variant?.name,
        sku: item.variant?.sku ?? item.product.id,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.totalPrice,
      })),
      shippingAddress: address,
      billingAddress: address,
      subtotal: totals.subtotal,
      discount: totals.discount,
      couponCode: totals.couponCode,
      couponDiscount: totals.couponDiscount,
      shippingCost: totals.shippingCost,
      tax: totals.tax,
      total: totals.total,
      notes: formData.notes,
      timeline: [{ status: "pending", timestamp: now, note: "Order placed" }],
      createdAt: now,
      updatedAt: now,
    };
    allOrders.unshift(order);
    return order;
  },
  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    await delay();
    const index = allOrders.findIndex((o) => o.id === id);
    if (index === -1) throw new Error(`Order not found: ${id}`);
    const now = new Date().toISOString();
    const updated: Order = {
      ...allOrders[index],
      status,
      timeline: [...allOrders[index].timeline, { status, timestamp: now }],
    };
    allOrders[index] = updated;
    return updated;
  },
  async cancel(id: string, reason?: string): Promise<Order> {
    await delay();
    const index = allOrders.findIndex((o) => o.id === id);
    if (index === -1) throw new Error(`Order not found: ${id}`);

    const order = allOrders[index];
    if (!CANCELLABLE_STATUSES.includes(order.status)) {
      throw new Error("This order can no longer be cancelled.");
    }

    const now = new Date().toISOString();
    const cancelled: Order = {
      ...order,
      status: "cancelled",
      cancelledAt: now,
      timeline: [
        ...order.timeline,
        { status: "cancelled", timestamp: now, note: reason ?? "Cancelled by customer" },
      ],
    };
    allOrders[index] = cancelled;
    return cancelled;
  },
};

/* ── Auth API (mock) ── */
export const mockAuthApi = {
  async login(email: string, password: string) {
    await delay();
    const { users: allUsers } = await import("./users");
    const { DEMO_ACCOUNTS } = await import("./users");

    const account = DEMO_ACCOUNTS.find((a) => a.email === email && a.password === password);
    if (!account) throw new Error("Invalid email or password");

    const user = allUsers.find((u) => u.email === email);
    if (!user) throw new Error("User not found");

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: user.displayName,
        avatar: user.avatar,
        phone: user.phone,
        role: user.role,
        status: user.status,
        isEmailVerified: user.isEmailVerified,
        addresses: user.addresses,
        createdAt: user.createdAt,
      },
      tokens: {
        accessToken:  `mock_access_${user.id}_${Date.now()}`,
        refreshToken: `mock_refresh_${user.id}_${Date.now()}`,
        expiresIn: 3600,
      },
    };
  },

  async register(data: { firstName: string; lastName: string; email: string }) {
    await delay();
    return {
      user: {
        id: `user-${Date.now()}`,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        displayName: `${data.firstName} ${data.lastName}`,
        role: "customer" as const,
        status: "active" as const,
        isEmailVerified: false,
        addresses: [],
        createdAt: new Date().toISOString(),
      },
      tokens: {
        accessToken:  `mock_access_new_${Date.now()}`,
        refreshToken: `mock_refresh_new_${Date.now()}`,
        expiresIn: 3600,
      },
    };
  },
};

/* ── Coupon validation ── */
import { DEMO_COUPONS } from "@/constants";

export const mockCouponApi = {
  async validate(code: string, subtotal: number) {
    await delay();
    const coupon = DEMO_COUPONS[code.toUpperCase()];
    if (!coupon) return { isValid: false, discountAmount: 0, message: "Invalid coupon code" };

    const discount =
      coupon.type === "percentage"
        ? (subtotal * coupon.value) / 100
        : coupon.value;

    return {
      isValid: true,
      coupon: { code, ...coupon },
      discountAmount: Math.round(discount * 100) / 100,
      message: `${coupon.description} applied!`,
    };
  },
};
