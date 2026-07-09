import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";
import { STORAGE_KEYS, TAX_RATE, FREE_SHIPPING_THRESHOLD, DEMO_COUPONS, ROUTES } from "@/constants";
import { formatCurrency } from "@/lib/utils";
import { env } from "@/config/env";
import { cartService } from "@/services";
import { useAuthStore } from "@/store/authStore";
import type { CartItem, ProductSummary, ProductVariant, ShippingOption } from "@/types";

/* Best-effort mirror of cart mutations to the real backend when signed
 * in — the Zustand store above stays the single source of truth the UI
 * reads from (the backend has no guest-cart support, so this can never
 * replace it). Failures are swallowed: a sync hiccup must never block
 * or roll back the user's local cart action. Quantity-update/remove
 * aren't mirrored here since the backend assigns its own cart-item ids
 * that this store has no reliable mapping to yet. */
function syncAddItemToBackend(productId: string, quantity: number, variantId?: string) {
  if (env.USE_MOCK_DATA || !useAuthStore.getState().isAuthenticated) return;
  cartService.addItem(productId, quantity, variantId).catch(() => {});
}

function syncClearCartToBackend() {
  if (env.USE_MOCK_DATA || !useAuthStore.getState().isAuthenticated) return;
  cartService.clearCart().catch(() => {});
}

interface CartStore {
  /* State */
  items: CartItem[];
  savedItems: CartItem[];
  couponCode: string;
  couponDiscount: number;
  selectedShipping: ShippingOption | null;

  /* Computed */
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;

  /* Actions */
  addItem: (product: ProductSummary, quantity?: number, variant?: ProductVariant) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  saveForLater: (itemId: string) => void;
  moveToCart: (itemId: string) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  setShipping: (option: ShippingOption) => void;
  getItemQuantity: (productId: string, variantId?: string) => number;
  isInCart: (productId: string, variantId?: string) => boolean;
}

function computeId(productId: string, variantId?: string): string {
  return variantId ? `${productId}-${variantId}` : productId;
}

function computeTotalsRaw(
  items: CartItem[],
  couponDiscount: number,
  selectedShipping: ShippingOption | null
) {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const originalSubtotal = items.reduce(
    (sum, item) =>
      sum + (item.variant?.compareAtPrice ?? item.product.compareAtPrice ?? item.price) * item.quantity,
    0
  );
  const productDiscount = Math.max(0, originalSubtotal - subtotal);
  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);

  const shippingCost =
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : (selectedShipping?.price ?? 0);

  const taxableAmount = discountedSubtotal;
  const tax = Math.round(taxableAmount * TAX_RATE * 100) / 100;
  const total = discountedSubtotal + shippingCost + tax;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { subtotal, discount: productDiscount, shippingCost, tax, total, itemCount };
}

/* Memoized by reference identity of the three inputs — every mutation in
   this store creates new references, so this correctly avoids redoing the
   same reduce-heavy computation for each of the 5 getters below when they're
   all read within the same render (they share the same input references
   until the next `set()` call). */
let lastInputs: readonly [CartItem[], number, ShippingOption | null] | null = null;
let lastResult: ReturnType<typeof computeTotalsRaw> | null = null;

function computeTotals(
  items: CartItem[],
  couponDiscount: number,
  selectedShipping: ShippingOption | null
) {
  if (
    lastInputs &&
    lastInputs[0] === items &&
    lastInputs[1] === couponDiscount &&
    lastInputs[2] === selectedShipping
  ) {
    return lastResult!;
  }
  lastInputs = [items, couponDiscount, selectedShipping];
  lastResult = computeTotalsRaw(items, couponDiscount, selectedShipping);
  return lastResult;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      /* ── State ── */
      items: [],
      savedItems: [],
      couponCode: "",
      couponDiscount: 0,
      selectedShipping: null,

      /* ── Computed (derived, recalculated on access) ──
         Defensive against `get()` being momentarily undefined while
         zustand's persist middleware evaluates these getters during its
         internal state merge/hydration step (before the store is fully
         constructed) — without the fallback, that merge throws, silently
         aborts hydration, and the cart never survives a page reload. */
      get itemCount() {
        return (get()?.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
      },
      get subtotal() {
        const s = get();
        if (!s) return 0;
        return computeTotals(s.items, s.couponDiscount, s.selectedShipping).subtotal;
      },
      get discount() {
        const s = get();
        if (!s) return 0;
        return computeTotals(s.items, s.couponDiscount, s.selectedShipping).discount;
      },
      get shippingCost() {
        const s = get();
        if (!s) return 0;
        return computeTotals(s.items, s.couponDiscount, s.selectedShipping).shippingCost;
      },
      get tax() {
        const s = get();
        if (!s) return 0;
        return computeTotals(s.items, s.couponDiscount, s.selectedShipping).tax;
      },
      get total() {
        const s = get();
        if (!s) return 0;
        return computeTotals(s.items, s.couponDiscount, s.selectedShipping).total;
      },

      /* ── Actions ── */
      addItem: (product, quantity = 1, variant) => {
        const id = computeId(product.id, variant?.id);
        const price = variant?.price ?? product.price;

        set((state) => {
          const existingIndex = state.items.findIndex((item) => item.id === id);

          if (existingIndex >= 0) {
            const existing = state.items[existingIndex];
            const newQty = existing.quantity + quantity;
            const stock = variant?.stock ?? product.stock;

            if (newQty > stock) {
              toast.error(`Only ${stock} items available in stock`);
              return state;
            }

            const updated = [...state.items];
            updated[existingIndex] = {
              ...existing,
              quantity: newQty,
              totalPrice: price * newQty,
            };
            return { items: updated };
          }

          const newItem: CartItem = {
            id,
            productId: product.id,
            product,
            variantId: variant?.id,
            variant,
            quantity,
            price,
            totalPrice: price * quantity,
          };

          return { items: [...state.items, newItem] };
        });

        toast.success(`${product.name} added to cart`, {
          description: `${formatCurrency(price)} × ${quantity}`,
          action: {
            label: "View Cart",
            onClick: () => window.location.assign(ROUTES.CART),
          },
        });

        syncAddItemToBackend(product.id, quantity, variant?.id);
      },

      removeItem: (itemId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
          savedItems: state.savedItems.filter((item) => item.id !== itemId),
        }));
        toast.success("Item removed");
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        set((state) => {
          const item = state.items.find((i) => i.id === itemId);
          if (!item) return state;

          const stock = item.variant?.stock ?? item.product.stock;
          const clampedQty = Math.min(quantity, stock, 99);

          return {
            items: state.items.map((i) =>
              i.id === itemId
                ? { ...i, quantity: clampedQty, totalPrice: i.price * clampedQty }
                : i
            ),
          };
        });
      },

      clearCart: () => {
        set({
          items: [],
          couponCode: "",
          couponDiscount: 0,
          selectedShipping: null,
        });
        syncClearCartToBackend();
      },

      saveForLater: (itemId) => {
        set((state) => {
          const item = state.items.find((i) => i.id === itemId);
          if (!item) return state;
          return {
            items: state.items.filter((i) => i.id !== itemId),
            savedItems: [...state.savedItems, item],
          };
        });
        toast.success("Saved for later");
      },

      moveToCart: (itemId) => {
        set((state) => {
          const item = state.savedItems.find((i) => i.id === itemId);
          if (!item) return state;

          const savedItems = state.savedItems.filter((i) => i.id !== itemId);
          const existingIndex = state.items.findIndex((i) => i.id === itemId);

          if (existingIndex >= 0) {
            const existing = state.items[existingIndex];
            const stock = item.variant?.stock ?? item.product.stock;
            const newQty = Math.min(existing.quantity + item.quantity, stock);
            const items = [...state.items];
            items[existingIndex] = {
              ...existing,
              quantity: newQty,
              totalPrice: existing.price * newQty,
            };
            return { savedItems, items };
          }

          return { savedItems, items: [...state.items, item] };
        });
        toast.success("Moved to cart");
      },

      applyCoupon: (code) => {
        const upperCode = code.toUpperCase().trim();
        const coupon = DEMO_COUPONS[upperCode];

        if (!coupon) {
          return { success: false, message: "Invalid coupon code. Please try again." };
        }

        const { subtotal } = computeTotals(get().items, 0, get().selectedShipping);

        if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
          return {
            success: false,
            message: `This code requires a minimum order of ${formatCurrency(coupon.minSubtotal)}.`,
          };
        }

        let discountAmount = 0;

        if (coupon.type === "percentage") {
          discountAmount = (subtotal * coupon.value) / 100;
        } else {
          discountAmount = coupon.value;
        }

        discountAmount = Math.min(discountAmount, subtotal);

        set({ couponCode: upperCode, couponDiscount: discountAmount });
        return {
          success: true,
          message: `${coupon.description} — ${formatCurrency(discountAmount)} saved!`,
        };
      },

      removeCoupon: () => {
        set({ couponCode: "", couponDiscount: 0 });
        toast.success("Coupon removed");
      },

      setShipping: (option) => {
        set({ selectedShipping: option });
      },

      getItemQuantity: (productId, variantId) => {
        const id = computeId(productId, variantId);
        return get().items.find((i) => i.id === id)?.quantity ?? 0;
      },

      isInCart: (productId, variantId) => {
        const id = computeId(productId, variantId);
        return get().items.some((i) => i.id === id);
      },
    }),
    {
      name: STORAGE_KEYS.CART,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        savedItems: state.savedItems,
        couponCode: state.couponCode,
        couponDiscount: state.couponDiscount,
        selectedShipping: state.selectedShipping,
      }),
    }
  )
);

/* ── Selectors ── */
export const selectCartItems = (state: CartStore) => state.items;
export const selectCartItemCount = (state: CartStore) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotal = (state: CartStore) =>
  computeTotals(state.items, state.couponDiscount, state.selectedShipping).total;
