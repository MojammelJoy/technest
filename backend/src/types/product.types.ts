import type { Product, ProductImage, ProductSpec, ProductVariant, Category, Brand } from "@prisma/client";

export type ProductWithRelations = Product & {
  category: Category;
  brand: Brand;
  images: ProductImage[];
  specs: ProductSpec[];
  variants: ProductVariant[];
};

interface ComputedProductFields {
  discountPercent: number | null;
  isOnSale: boolean;
  isLowStock: boolean;
}

export type ProductVariantResponse = Omit<ProductVariant, "price" | "compareAtPrice" | "productId"> & {
  price: number;
  compareAtPrice: number | null;
};

/* Full detail shape — returned by GET /products/:slug and admin CRUD
   responses. */
export type ProductDetailResponse = Omit<
  ProductWithRelations,
  "price" | "compareAtPrice" | "costPrice" | "rating" | "categoryId" | "brandId" | "variants" | "category" | "brand"
> &
  ComputedProductFields & {
    price: number;
    compareAtPrice: number | null;
    costPrice: number | null;
    rating: number;
    category: Pick<Category, "id" | "name" | "slug">;
    brand: Pick<Brand, "id" | "name" | "slug" | "logo">;
    variants: ProductVariantResponse[];
  };

/* Lighter shape for list/grid endpoints (search, featured, bestsellers,
   flash-sale) — mirrors the frontend's ProductSummary type so it maps
   onto the existing UI without transformation. */
export type ProductSummaryResponse = ComputedProductFields &
  Pick<
    Product,
    | "id"
    | "name"
    | "slug"
    | "thumbnailUrl"
    | "stock"
    | "status"
    | "isNew"
    | "isFeatured"
    | "isBestseller"
    | "reviewCount"
    | "soldCount"
  > & {
    price: number;
    compareAtPrice: number | null;
    rating: number;
    category: Pick<Category, "id" | "name" | "slug">;
    brand: Pick<Brand, "id" | "name" | "slug" | "logo">;
  };
