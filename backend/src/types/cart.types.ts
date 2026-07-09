import type { Cart, CartItem, Product, ProductVariant } from "@prisma/client";

export type CartItemWithRelations = CartItem & {
  product: Product;
  variant: ProductVariant | null;
};

export type CartWithRelations = Cart & {
  items: CartItemWithRelations[];
};

export interface CartItemResponse {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  thumbnailUrl: string;
  variantId: string | null;
  variantName: string | null;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  availableStock: number;
  lineTotal: number;
}

export interface CartResponse {
  id: string;
  items: CartItemResponse[];
  itemCount: number;
  subtotal: number;
  saleSavings: number;
  couponCode: string | null;
  discountAmount: number;
  total: number;
}
