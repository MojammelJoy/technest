/* ──────────────────────────────────────────────────────────
   TechNest — Application Constants
────────────────────────────────────────────────────────── */

// ─── App ────────────────────────────────────────────────
export const APP_NAME = "TechNest" as const;
export const APP_TAGLINE = "Premium Electronics, Unmatched Experience" as const;

// ─── Routes ──────────────────────────────────────────────
export const ROUTES = {
  // Public
  HOME: "/",
  PRODUCTS: "/products",
  PRODUCT_DETAIL: (slug: string) => `/products/${slug}`,
  CATEGORIES: "/categories",
  CATEGORY_DETAIL: (slug: string) => `/categories/${slug}`,
  BRANDS: "/brands",
  BRAND_DETAIL: (slug: string) => `/brands/${slug}`,
  ABOUT: "/about",
  CONTACT: "/contact",

  // Auth
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",

  // Customer
  DASHBOARD: "/account",
  PROFILE: "/account/profile",
  WISHLIST: "/account/wishlist",
  SAVED_ITEMS: "/account/saved-items",
  CART: "/cart",
  CHECKOUT: "/checkout",
  ORDER_SUCCESS: "/order-success",
  MY_ORDERS: "/account/orders",
  ADDRESSES: "/account/addresses",
  ACCOUNT_SETTINGS: "/account/settings",
  ACCOUNT_SECURITY: "/account/security",
  ORDER_DETAIL: (id: string) => `/account/orders/${id}`,

  // Admin
  ADMIN: "/admin",
  ADMIN_PRODUCTS: "/admin/products",
  ADMIN_CATEGORIES: "/admin/categories",
  ADMIN_BRANDS: "/admin/brands",
  ADMIN_ORDERS: "/admin/orders",
  ADMIN_CUSTOMERS: "/admin/customers",
  ADMIN_ANALYTICS: "/admin/analytics",

  // System
  NOT_FOUND: "*",
} as const;

// ─── API Endpoints ────────────────────────────────────────
export const API_ENDPOINTS = {
  // Auth
  AUTH_LOGIN: "/auth/login",
  AUTH_REGISTER: "/auth/register",
  AUTH_LOGOUT: "/auth/logout",
  AUTH_REFRESH: "/auth/refresh",
  AUTH_FORGOT_PASSWORD: "/auth/forgot-password",
  AUTH_RESET_PASSWORD: "/auth/reset-password",
  AUTH_ME: "/auth/me",

  // Products
  PRODUCTS: "/products",
  PRODUCT_BY_SLUG: (slug: string) => `/products/${slug}`,
  PRODUCT_REVIEWS: (id: string) => `/products/${id}/reviews`,
  FEATURED_PRODUCTS: "/products/featured",
  BESTSELLER_PRODUCTS: "/products/bestsellers",

  // Categories
  CATEGORIES: "/categories",
  CATEGORY_BY_SLUG: (slug: string) => `/categories/${slug}`,
  CATEGORY_PRODUCTS: (slug: string) => `/categories/${slug}/products`,

  // Brands
  BRANDS: "/brands",
  BRAND_BY_SLUG: (slug: string) => `/brands/${slug}`,

  // Orders
  ORDERS: "/orders",
  ORDER_BY_ID: (id: string) => `/orders/${id}`,

  // Profile
  PROFILE: "/profile",
  PROFILE_ADDRESSES: "/profile/addresses",

  // Admin
  ADMIN_STATS: "/admin/stats",
  ADMIN_USERS: "/admin/users",

  // Other
  SEARCH: "/search",
  COUPONS_VALIDATE: "/coupons/validate",
  NEWSLETTER_SUBSCRIBE: "/newsletter/subscribe",
} as const;

// ─── Query Keys ───────────────────────────────────────────
export const QUERY_KEYS = {
  PRODUCTS: "products",
  PRODUCT: "product",
  FEATURED_PRODUCTS: "featured-products",
  BESTSELLERS: "bestsellers",
  DEALS: "todays-deals",
  FLASH_SALE: "flash-sale",
  RELATED_PRODUCTS: "related-products",
  CATEGORIES: "categories",
  CATEGORY: "category",
  BRANDS: "brands",
  BRAND: "brand",
  REVIEWS: "reviews",
  ORDERS: "orders",
  ORDER: "order",
  PROFILE: "profile",
  WISHLIST: "wishlist",
  CART: "cart",
  SEARCH: "search",
  ADMIN_STATS: "admin-stats",
  ADMIN_ORDERS: "admin-orders",
  ADMIN_PRODUCTS: "admin-products",
  ADMIN_CUSTOMERS: "admin-customers",
  COUPONS: "coupons",
} as const;

// ─── Pagination ───────────────────────────────────────────
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  LIMIT_OPTIONS: [12, 24, 48, 96],
  MAX_LIMIT: 100,
} as const;

// ─── Sort Options ─────────────────────────────────────────
export const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance" },
  { label: "Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Highest Rated", value: "rating" },
  { label: "Best Sellers", value: "bestseller" },
  { label: "Name A-Z", value: "name_asc" },
] as const;

// ─── Navigation ───────────────────────────────────────────
export const NAV_LINKS = [
  { label: "Home", href: ROUTES.HOME },
  { label: "Products", href: ROUTES.PRODUCTS },
  { label: "Categories", href: ROUTES.CATEGORIES },
  { label: "Brands", href: ROUTES.BRANDS },
  { label: "Deals", href: `${ROUTES.PRODUCTS}?onSale=true` },
  { label: "About", href: ROUTES.ABOUT },
  { label: "Contact", href: ROUTES.CONTACT },
] as const;

export const ACCOUNT_NAV_LINKS = [
  { label: "Profile", href: ROUTES.PROFILE, icon: "User" },
  { label: "My Orders", href: ROUTES.MY_ORDERS, icon: "ShoppingBag" },
  { label: "Wishlist", href: ROUTES.WISHLIST, icon: "Heart" },
] as const;

// ─── Local Storage Keys ───────────────────────────────────
export const STORAGE_KEYS = {
  AUTH_TOKEN: "tn_access_token",
  REFRESH_TOKEN: "tn_refresh_token",
  USER: "tn_user",
  CART: "tn_cart",
  WISHLIST: "tn_wishlist",
  THEME: "tn_theme",
  RECENT_SEARCHES: "tn_recent_searches",
  CHECKOUT_SESSION: "tn_checkout",
} as const;

// ─── Order Status Config ──────────────────────────────────
export const ORDER_STATUS_CONFIG = {
  pending: { label: "Pending", color: "warning", icon: "Clock" },
  confirmed: { label: "Confirmed", color: "info", icon: "CheckCircle" },
  processing: { label: "Processing", color: "info", icon: "Settings" },
  shipped: { label: "Shipped", color: "primary", icon: "Truck" },
  out_for_delivery: { label: "Out for Delivery", color: "primary", icon: "MapPin" },
  delivered: { label: "Delivered", color: "success", icon: "PackageCheck" },
  cancelled: { label: "Cancelled", color: "error", icon: "X" },
  refund_requested: { label: "Refund Requested", color: "warning", icon: "RotateCcw" },
  refunded: { label: "Refunded", color: "success", icon: "RefreshCw" },
  failed: { label: "Failed", color: "error", icon: "AlertCircle" },
} as const;

// ─── Payment Status Config ────────────────────────────────
export const PAYMENT_STATUS_CONFIG = {
  pending: { label: "Pending", color: "warning" },
  paid: { label: "Paid", color: "success" },
  failed: { label: "Failed", color: "error" },
  refunded: { label: "Refunded", color: "info" },
  partially_refunded: { label: "Partially Refunded", color: "info" },
} as const;

// ─── Shipping Options ────────────────────────────────────
export const SHIPPING_OPTIONS = [
  {
    id: "standard",
    name: "Standard Delivery",
    description: "5-7 business days",
    price: 5.99,
    estimatedDays: 7,
    method: "standard" as const,
  },
  {
    id: "express",
    name: "Express Delivery",
    description: "2-3 business days",
    price: 12.99,
    estimatedDays: 3,
    method: "express" as const,
  },
  {
    id: "overnight",
    name: "Overnight Delivery",
    description: "Next business day",
    price: 24.99,
    estimatedDays: 1,
    method: "overnight" as const,
  },
] as const;

// ─── Tax Rates ────────────────────────────────────────────
export const TAX_RATE = 0.08; // 8%
export const FREE_SHIPPING_THRESHOLD = 100; // $100+
export const COD_SURCHARGE = 2; // flat fee for Cash on Delivery orders under the threshold below
export const COD_SURCHARGE_THRESHOLD = 50;

// ─── Image ───────────────────────────────────────────────
export const IMAGE_PLACEHOLDERS = {
  PRODUCT: "https://placehold.co/600x600/f1f5f9/94a3b8?text=Product",
  CATEGORY: "https://placehold.co/400x300/f1f5f9/94a3b8?text=Category",
  BRAND: "https://placehold.co/200x80/f1f5f9/94a3b8?text=Brand",
  AVATAR: "https://placehold.co/100x100/e2e8f0/64748b?text=User",
} as const;

// ─── Social Links ─────────────────────────────────────────
export const SOCIAL_LINKS = {
  twitter: "https://twitter.com/technest",
  facebook: "https://facebook.com/technest",
  instagram: "https://instagram.com/technest",
  youtube: "https://youtube.com/technest",
  linkedin: "https://linkedin.com/company/technest",
} as const;

// ─── Contact ─────────────────────────────────────────────
export const CONTACT_INFO = {
  email: "support@technest.com",
  phone: "+1 (555) 123-4567",
  address: "123 Tech Street, Silicon Valley, CA 94025",
  businessHours: "Mon-Fri: 9am-6pm PST",
} as const;

// ─── Currency ────────────────────────────────────────────
export const CURRENCY = {
  CODE: "USD",
  SYMBOL: "$",
  LOCALE: "en-US",
} as const;

// ─── Rating ──────────────────────────────────────────────
export const MAX_RATING = 5;

// ─── Password ─────────────────────────────────────────────
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

// ─── Cache times ──────────────────────────────────────────
export const CACHE_TIMES = {
  SHORT: 1000 * 60 * 2,      // 2 minutes
  MEDIUM: 1000 * 60 * 10,    // 10 minutes
  LONG: 1000 * 60 * 30,      // 30 minutes
  VERY_LONG: 1000 * 60 * 60, // 1 hour
} as const;

// ─── Coupon Validation ────────────────────────────────────
export const DEMO_COUPONS: Record<string, { type: "percentage" | "fixed"; value: number; description: string; minSubtotal?: number }> = {
  TECH10: { type: "percentage", value: 10, description: "10% off your order" },
  TECH20: { type: "percentage", value: 20, description: "20% off your order" },
  SAVE50: { type: "fixed", value: 50, description: "$50 off orders over $200", minSubtotal: 200 },
  NEWUSER: { type: "percentage", value: 15, description: "15% off for new customers" },
  FLASH30: { type: "percentage", value: 30, description: "30% off flash sale items" },
};
