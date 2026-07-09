import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ProductSummary } from "@/types";

const MAX_ITEMS = 12;

interface RecentlyViewedStore {
  items: ProductSummary[];
  addProduct: (product: ProductSummary) => void;
  clearAll: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedStore>()(
  persist(
    (set) => ({
      items: [],

      addProduct: (product) =>
        set((state) => {
          const filtered = state.items.filter((p) => p.id !== product.id);
          return { items: [product, ...filtered].slice(0, MAX_ITEMS) };
        }),

      clearAll: () => set({ items: [] }),
    }),
    {
      name: "tn_recently_viewed",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

/** Hook — returns items excluding the current product */
export function useRecentlyViewed(excludeId?: string) {
  const { items, addProduct } = useRecentlyViewedStore();
  const filtered = excludeId ? items.filter((p) => p.id !== excludeId) : items;
  return { items: filtered, addProduct };
}
