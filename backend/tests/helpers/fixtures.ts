import { Prisma, type User, type Product, type Category, type Brand, type Coupon } from "@prisma/client";

/* Builder functions for the Prisma model shapes tests need most often —
   each takes a partial override so a test only spells out the fields it
   actually cares about, while everything else stays a valid default. */

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user_1",
    email: "test@example.com",
    passwordHash: "$2a$12$hashedpasswordvalue",
    firstName: "Test",
    lastName: "User",
    phone: null,
    role: "CUSTOMER",
    avatarUrl: null,
    avatarPublicId: null,
    isEmailVerified: true,
    emailVerificationToken: null,
    emailVerificationExpiry: null,
    passwordResetToken: null,
    passwordResetExpiry: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

export function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: "category_1",
    name: "Laptops",
    slug: "laptops",
    description: null,
    image: null,
    icon: null,
    parentId: null,
    isActive: true,
    sortOrder: 0,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

export function makeBrand(overrides: Partial<Brand> = {}): Brand {
  return {
    id: "brand_1",
    name: "Acme",
    slug: "acme",
    description: null,
    logo: null,
    banner: null,
    website: null,
    foundedYear: null,
    origin: null,
    isActive: true,
    isFeatured: false,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "product_1",
    name: "Test Laptop",
    slug: "test-laptop",
    sku: "SKU-001",
    shortDescription: "A great laptop",
    description: "A great laptop with lots of features",
    price: new Prisma.Decimal(999.99),
    compareAtPrice: null,
    costPrice: null,
    thumbnailUrl: "https://example.com/laptop.jpg",
    categoryId: "category_1",
    brandId: "brand_1",
    stock: 10,
    lowStockThreshold: 5,
    trackInventory: true,
    status: "PUBLISHED",
    isNew: false,
    isFeatured: false,
    isBestseller: false,
    rating: new Prisma.Decimal(4.5),
    reviewCount: 0,
    soldCount: 0,
    viewCount: 0,
    warranty: null,
    returnPolicy: null,
    metaTitle: null,
    metaDescription: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

export function makeCoupon(overrides: Partial<Coupon> = {}): Coupon {
  return {
    id: "coupon_1",
    code: "SAVE10",
    type: "PERCENTAGE",
    value: new Prisma.Decimal(10),
    description: "10% off",
    minSubtotal: null,
    maxDiscount: null,
    isActive: true,
    usageLimit: null,
    usageCount: 0,
    expiresAt: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}
