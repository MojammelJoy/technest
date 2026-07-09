/* ──────────────────────────────────────────────────────────
   TechNest — Complete Domain Type Definitions
   Central source of truth for all TypeScript types
────────────────────────────────────────────────────────── */

// ─── Primitives & Utilities ─────────────────────────────
export type ID = string;
export type ISO8601 = string;
export type Currency = number;

export interface Timestamps {
  readonly createdAt: ISO8601;
  readonly updatedAt: ISO8601;
}

export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
  readonly hasNext: boolean;
  readonly hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  readonly data: T[];
  readonly meta: PaginationMeta;
}

export interface ApiResponse<T = unknown> {
  readonly success: boolean;
  readonly message: string;
  readonly data: T;
}

export interface ApiError {
  readonly success: false;
  readonly message: string;
  readonly errors?: Record<string, string[]>;
  readonly statusCode: number;
}

export interface SelectOption<T = string> {
  readonly label: string;
  readonly value: T;
  readonly disabled?: boolean;
}

// ─── Address ────────────────────────────────────────────
export interface Address {
  readonly id: ID;
  readonly label: string; // "Home", "Work", etc.
  readonly firstName: string;
  readonly lastName: string;
  readonly street: string;
  readonly street2?: string;
  readonly city: string;
  readonly state: string;
  readonly postalCode: string;
  readonly country: string;
  readonly phone: string;
  readonly isDefault: boolean;
}

export type AddressInput = Omit<Address, "id" | "isDefault"> & {
  isDefault?: boolean;
};

// ─── User & Auth ─────────────────────────────────────────
export type UserRole = "customer" | "admin" | "superadmin";
export type AccountStatus = "active" | "suspended" | "pending_verification";

export interface User extends Timestamps {
  readonly id: ID;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly displayName: string;
  readonly avatar?: string;
  readonly phone?: string;
  readonly role: UserRole;
  readonly status: AccountStatus;
  readonly isEmailVerified: boolean;
  readonly addresses: Address[];
}

export type UserProfile = Pick<
  User,
  | "id"
  | "email"
  | "firstName"
  | "lastName"
  | "displayName"
  | "avatar"
  | "phone"
  | "role"
  | "status"
  | "isEmailVerified"
  | "addresses"
  | "createdAt"
>;

export interface AuthTokens {
  readonly accessToken: string;
  /** Absent when the backend transports the refresh token as an httpOnly cookie instead of a JS-readable value. */
  readonly refreshToken?: string;
  readonly expiresIn?: number;
}

export interface AuthState {
  readonly user: UserProfile | null;
  readonly tokens: AuthTokens | null;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
}

export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
  readonly rememberMe?: boolean;
}

export interface RegisterInput {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly agreeToTerms: boolean;
}

export interface ForgotPasswordInput {
  readonly email: string;
}

export interface ResetPasswordInput {
  readonly token: string;
  readonly password: string;
  readonly confirmPassword: string;
}

export interface ChangePasswordInput {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

// ─── Category ────────────────────────────────────────────
export interface Category extends Timestamps {
  readonly id: ID;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  readonly image: string;
  readonly icon: string;
  readonly parentId: ID | null;
  readonly children?: Category[];
  readonly productCount: number;
  readonly isActive: boolean;
  readonly sortOrder: number;
}

export type CategoryTree = Category & {
  readonly children: CategoryTree[];
};

// ─── Brand ───────────────────────────────────────────────
export interface Brand extends Timestamps {
  readonly id: ID;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  readonly logo: string;
  readonly banner?: string;
  readonly website?: string;
  readonly productCount: number;
  readonly isActive: boolean;
  readonly isFeatured: boolean;
  readonly foundedYear?: number;
  readonly origin?: string;
}

// ─── Product ─────────────────────────────────────────────
export type ProductStatus = "draft" | "published" | "archived" | "out_of_stock";
export type ProductCondition = "new" | "refurbished" | "used";

export interface ProductImage {
  readonly id: ID;
  readonly url: string;
  readonly alt: string;
  readonly order: number;
  readonly isPrimary: boolean;
}

export interface ProductSpec {
  readonly label: string;
  readonly value: string;
  readonly group?: string;
}

export interface ProductVariantOption {
  readonly id: ID;
  readonly label: string;
  readonly value: string;
  readonly colorHex?: string;
}

export interface ProductVariant {
  readonly id: ID;
  readonly name: string;
  readonly sku: string;
  readonly price: Currency;
  readonly compareAtPrice?: Currency;
  readonly stock: number;
  readonly options: ProductVariantOption[];
  readonly image?: string;
  readonly isDefault: boolean;
}

export interface ProductTag {
  readonly id: ID;
  readonly name: string;
  readonly slug: string;
}

export interface ProductDimensions {
  readonly width?: number;
  readonly height?: number;
  readonly depth?: number;
  readonly weight?: number;
  readonly unit?: "mm" | "cm" | "in";
  readonly weightUnit?: "kg" | "g" | "lb";
}

export interface Product extends Timestamps {
  readonly id: ID;
  readonly name: string;
  readonly slug: string;
  readonly sku: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly price: Currency;
  readonly compareAtPrice?: Currency;
  readonly discountPercent?: number;
  readonly costPrice?: Currency;
  readonly images: ProductImage[];
  readonly thumbnailUrl: string;
  readonly categoryId: ID;
  readonly category: Pick<Category, "id" | "name" | "slug">;
  readonly brandId: ID;
  readonly brand: Pick<Brand, "id" | "name" | "slug" | "logo">;
  readonly tags: ProductTag[];
  readonly specs: ProductSpec[];
  readonly variants: ProductVariant[];
  readonly hasVariants: boolean;
  readonly stock: number;
  readonly lowStockThreshold: number;
  readonly isLowStock: boolean;
  readonly trackInventory: boolean;
  readonly status: ProductStatus;
  readonly condition: ProductCondition;
  readonly isNew: boolean;
  readonly isFeatured: boolean;
  readonly isBestseller: boolean;
  readonly isOnSale: boolean;
  readonly rating: number;
  readonly reviewCount: number;
  readonly soldCount: number;
  readonly viewCount: number;
  readonly dimensions?: ProductDimensions;
  readonly warranty?: string;
  readonly returnPolicy?: string;
  readonly metaTitle?: string;
  readonly metaDescription?: string;
}

export type ProductSummary = Pick<
  Product,
  | "id"
  | "name"
  | "slug"
  | "sku"
  | "categoryId"
  | "brandId"
  | "price"
  | "compareAtPrice"
  | "discountPercent"
  | "thumbnailUrl"
  | "images"
  | "category"
  | "brand"
  | "stock"
  | "isLowStock"
  | "isNew"
  | "isFeatured"
  | "isBestseller"
  | "isOnSale"
  | "rating"
  | "reviewCount"
  | "status"
>;

export type ProductListItem = ProductSummary;

// ─── Review ──────────────────────────────────────────────
export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ReviewImage {
  readonly id: ID;
  readonly url: string;
}

export interface Review extends Timestamps {
  readonly id: ID;
  readonly productId: ID;
  readonly userId: ID;
  readonly user: Pick<User, "id" | "displayName" | "avatar">;
  readonly rating: number;
  readonly title: string;
  readonly body: string;
  readonly images: ReviewImage[];
  readonly isVerifiedPurchase: boolean;
  readonly helpfulCount: number;
  readonly status: ReviewStatus;
}

export interface ReviewInput {
  readonly productId: ID;
  readonly rating: number;
  readonly title: string;
  readonly body: string;
}

export interface RatingBreakdown {
  readonly star: 1 | 2 | 3 | 4 | 5;
  readonly count: number;
  readonly percent: number;
}

// ─── Cart ────────────────────────────────────────────────
export interface CartItem {
  readonly id: ID;
  readonly productId: ID;
  readonly product: ProductSummary;
  readonly variantId?: ID;
  readonly variant?: ProductVariant;
  readonly quantity: number;
  readonly price: Currency;
  readonly totalPrice: Currency;
  readonly savedForLater?: boolean;
}

export interface Cart {
  readonly id?: ID;
  readonly items: CartItem[];
  readonly savedItems: CartItem[];
  readonly itemCount: number;
  readonly subtotal: Currency;
  readonly discount: Currency;
  readonly couponDiscount: Currency;
  readonly couponCode?: string;
  readonly shippingCost: Currency;
  readonly tax: Currency;
  readonly total: Currency;
  readonly currency: string;
}

export interface CartItemInput {
  readonly productId: ID;
  readonly variantId?: ID;
  readonly quantity: number;
}

// ─── Coupon ──────────────────────────────────────────────
export type CouponType = "percentage" | "fixed" | "free_shipping" | "bogo";
export type CouponStatus = "active" | "inactive" | "expired";

export interface Coupon extends Timestamps {
  readonly id: ID;
  readonly code: string;
  readonly type: CouponType;
  readonly value: number;
  readonly minPurchaseAmount?: Currency;
  readonly maxDiscountAmount?: Currency;
  readonly usageLimit?: number;
  readonly usedCount: number;
  readonly perUserLimit?: number;
  readonly validFrom: ISO8601;
  readonly validUntil: ISO8601;
  readonly status: CouponStatus;
  readonly description?: string;
}

export interface CouponValidation {
  readonly isValid: boolean;
  readonly coupon?: Coupon;
  readonly discountAmount: Currency;
  readonly message: string;
}

// ─── Order ───────────────────────────────────────────────
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "refund_requested"
  | "refunded"
  | "failed";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
export type PaymentMethod = "card" | "paypal" | "bank_transfer" | "cash_on_delivery" | "wallet";
export type ShippingMethod = "standard" | "express" | "overnight" | "pickup";

export interface OrderItem {
  readonly id: ID;
  readonly productId: ID;
  readonly productName: string;
  readonly productSlug: string;
  readonly productImage: string;
  readonly variantId?: ID;
  readonly variantName?: string;
  readonly sku: string;
  readonly quantity: number;
  readonly unitPrice: Currency;
  readonly totalPrice: Currency;
}

export interface OrderTimeline {
  readonly status: OrderStatus;
  readonly timestamp: ISO8601;
  readonly note?: string;
  readonly updatedBy?: string;
}

export interface Order extends Timestamps {
  readonly id: ID;
  readonly orderNumber: string;
  readonly userId: ID;
  readonly customer: Pick<User, "id" | "displayName" | "email">;
  readonly status: OrderStatus;
  readonly paymentStatus: PaymentStatus;
  readonly paymentMethod: PaymentMethod;
  readonly shippingMethod: ShippingMethod;
  readonly items: OrderItem[];
  readonly shippingAddress: Address;
  readonly billingAddress: Address;
  readonly subtotal: Currency;
  readonly discount: Currency;
  readonly couponCode?: string;
  readonly couponDiscount: Currency;
  readonly shippingCost: Currency;
  readonly tax: Currency;
  readonly total: Currency;
  readonly notes?: string;
  readonly trackingNumber?: string;
  readonly estimatedDelivery?: ISO8601;
  readonly deliveredAt?: ISO8601;
  readonly cancelledAt?: ISO8601;
  readonly refundedAt?: ISO8601;
  readonly timeline: OrderTimeline[];
}

export type OrderSummary = Pick<
  Order,
  | "id"
  | "orderNumber"
  | "status"
  | "paymentStatus"
  | "total"
  | "createdAt"
>;

// Partial for list views
export interface OrderListItem extends Timestamps {
  readonly id: ID;
  readonly orderNumber: string;
  readonly status: OrderStatus;
  readonly paymentStatus: PaymentStatus;
  readonly itemCount: number;
  readonly total: Currency;
  readonly items: Pick<OrderItem, "productName" | "productImage" | "quantity">[];
}

// ─── Checkout ─────────────────────────────────────────────
export interface ShippingOption {
  readonly id: ID;
  readonly name: string;
  readonly description: string;
  readonly price: Currency;
  readonly estimatedDays: number;
  readonly method: ShippingMethod;
}

export interface CheckoutSession {
  readonly shippingAddress?: Address;
  readonly billingAddress?: Address;
  readonly billingSameAsShipping: boolean;
  readonly shippingMethod?: ShippingOption;
  readonly paymentMethod?: PaymentMethod;
  readonly couponCode?: string;
  readonly notes?: string;
}

// ─── Wishlist ─────────────────────────────────────────────
export interface WishlistItem {
  readonly id: ID;
  readonly productId: ID;
  readonly product: ProductSummary;
  readonly addedAt: ISO8601;
}

// ─── Notification ─────────────────────────────────────────
export type NotificationType = "order" | "promo" | "system" | "shipping" | "review";

export interface Notification extends Timestamps {
  readonly id: ID;
  readonly type: NotificationType;
  readonly title: string;
  readonly message: string;
  readonly isRead: boolean;
  readonly link?: string;
  readonly imageUrl?: string;
}

// ─── Search ───────────────────────────────────────────────
export interface SearchFilters {
  readonly query?: string;
  readonly categoryId?: ID;
  readonly brandIds?: ID[];
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly rating?: number;
  readonly inStock?: boolean;
  readonly isNew?: boolean;
  readonly isFeatured?: boolean;
  readonly isBestseller?: boolean;
  readonly isOnSale?: boolean;
  readonly tags?: string[];
  readonly sortBy?: ProductSortBy;
  readonly sortOrder?: "asc" | "desc";
  readonly page?: number;
  readonly limit?: number;
}

export type ProductSortBy =
  | "relevance"
  | "price_asc"
  | "price_desc"
  | "rating"
  | "newest"
  | "bestseller"
  | "name_asc";

export interface SearchSuggestion {
  readonly type: "product" | "category" | "brand";
  readonly id: ID;
  readonly label: string;
  readonly subtitle?: string;
  readonly imageUrl?: string;
  readonly url: string;
}

// ─── Analytics (Admin) ────────────────────────────────────
export interface DashboardStats {
  readonly totalRevenue: Currency;
  readonly totalOrders: number;
  readonly totalCustomers: number;
  readonly totalProducts: number;
  readonly revenueGrowth: number;
  readonly ordersGrowth: number;
  readonly customersGrowth: number;
  readonly avgOrderValue: Currency;
  readonly conversionRate: number;
}

export interface SalesDataPoint {
  readonly date: string;
  readonly revenue: Currency;
  readonly orders: number;
}

export interface TopProduct {
  readonly productId: ID;
  readonly productName: string;
  readonly productImage: string;
  readonly totalSold: number;
  readonly totalRevenue: Currency;
}

export interface TopCategory {
  readonly categoryId: ID;
  readonly categoryName: string;
  readonly totalSold: number;
  readonly revenue: Currency;
}

// ─── UI State Types ────────────────────────────────────────
export type Theme = "light" | "dark" | "system";
export type LayoutMode = "grid" | "list";
export type SidebarState = "expanded" | "collapsed" | "hidden";

export interface ToastPayload {
  readonly id: string;
  readonly type: "success" | "error" | "warning" | "info";
  readonly message: string;
  readonly duration?: number;
}

// ─── Form Types ────────────────────────────────────────────
export interface ContactFormInput {
  readonly name: string;
  readonly email: string;
  readonly subject: string;
  readonly message: string;
}

export interface NewsletterInput {
  readonly email: string;
}

export interface ProfileUpdateInput {
  readonly firstName: string;
  readonly lastName: string;
  readonly phone?: string;
  readonly avatar?: string;
}

// ─── Component Props Patterns ─────────────────────────────
export interface WithClassName {
  readonly className?: string;
}

export interface WithChildren {
  readonly children: React.ReactNode;
}

export interface WithOptionalChildren {
  readonly children?: React.ReactNode;
}

export interface AsyncState<T> {
  readonly data: T | null;
  readonly isLoading: boolean;
  readonly error: string | null;
}
