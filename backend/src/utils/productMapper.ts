import type { Prisma } from "@prisma/client";
import type { ProductWithRelations, ProductDetailResponse, ProductSummaryResponse, ProductVariantResponse } from "@/types/product.types";

function toNumber(value: Prisma.Decimal | null): number | null {
  return value === null ? null : value.toNumber();
}

function computeDiscountPercent(price: number, compareAtPrice: number | null): number | null {
  if (compareAtPrice === null || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

function computeIsLowStock(stock: number, lowStockThreshold: number): boolean {
  return stock > 0 && stock <= lowStockThreshold;
}

export function toProductDetail(product: ProductWithRelations): ProductDetailResponse {
  const price = product.price.toNumber();
  const compareAtPrice = toNumber(product.compareAtPrice);

  const variants: ProductVariantResponse[] = product.variants.map((variant) => ({
    ...variant,
    price: variant.price.toNumber(),
    compareAtPrice: toNumber(variant.compareAtPrice),
  }));

  return {
    ...product,
    price,
    compareAtPrice,
    costPrice: toNumber(product.costPrice),
    rating: product.rating.toNumber(),
    discountPercent: computeDiscountPercent(price, compareAtPrice),
    isOnSale: compareAtPrice !== null && compareAtPrice > price,
    isLowStock: computeIsLowStock(product.stock, product.lowStockThreshold),
    category: { id: product.category.id, name: product.category.name, slug: product.category.slug },
    brand: { id: product.brand.id, name: product.brand.name, slug: product.brand.slug, logo: product.brand.logo },
    variants,
  };
}

export function toProductSummary(product: ProductWithRelations): ProductSummaryResponse {
  const price = product.price.toNumber();
  const compareAtPrice = toNumber(product.compareAtPrice);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    thumbnailUrl: product.thumbnailUrl,
    stock: product.stock,
    status: product.status,
    isNew: product.isNew,
    isFeatured: product.isFeatured,
    isBestseller: product.isBestseller,
    reviewCount: product.reviewCount,
    soldCount: product.soldCount,
    price,
    compareAtPrice,
    rating: product.rating.toNumber(),
    discountPercent: computeDiscountPercent(price, compareAtPrice),
    isOnSale: compareAtPrice !== null && compareAtPrice > price,
    isLowStock: computeIsLowStock(product.stock, product.lowStockThreshold),
    category: { id: product.category.id, name: product.category.name, slug: product.category.slug },
    brand: { id: product.brand.id, name: product.brand.name, slug: product.brand.slug, logo: product.brand.logo },
  };
}
