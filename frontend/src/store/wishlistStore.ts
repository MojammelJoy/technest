import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";
import { STORAGE_KEYS, ROUTES } from "@/constants";
import type { WishlistItem, ProductSummary } from "@/types";

interface WishlistStore {
  items: WishlistItem[];
  addItem: (product: ProductSummary) => void;
  removeItem: (productId: string) => void;
  toggleItem: (product: ProductSummary) => void;
  clearWishlist: () => void;
  isWishlisted: (productId: string) => boolean;
  count: number;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      /* Defensive against `get()` being momentarily undefined while
         zustand's persist middleware evaluates this getter during its
         internal state merge/hydration step — without the fallback, that
         merge throws and the wishlist never survives a page reload. */
      get count() {
        return (get()?.items ?? []).length;
      },

      addItem: (product) => {
        const exists = get().items.some((i) => i.productId === product.id);
        if (exists) return;

        const newItem: WishlistItem = {
          id: `wl-${product.id}-${Date.now()}`,
          productId: product.id,
          product,
          addedAt: new Date().toISOString(),
        };

        set((state) => ({ items: [newItem, ...state.items] }));
        toast.success("Added to wishlist", {
          action: {
            label: "View Wishlist",
            onClick: () => window.location.assign(ROUTES.WISHLIST),
          },
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
        toast.success("Removed from wishlist");
      },

      toggleItem: (product) => {
        const exists = get().isWishlisted(product.id);
        if (exists) {
          get().removeItem(product.id);
        } else {
          get().addItem(product);
        }
      },

      clearWishlist: () => {
        set({ items: [] });
        toast.success("Wishlist cleared");
      },

      isWishlisted: (productId) => {
        return get().items.some((i) => i.productId === productId);
      },
    }),
    {
      name: STORAGE_KEYS.WISHLIST,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
