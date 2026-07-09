import { getKey, postKey, patchKey, delKey, del } from "@/services/axiosInstance";
import type { Cart } from "@/types";

const ENDPOINT = "/cart";

/**
 * Real-backend cart sync only — there is no mock branch here.
 *
 * The backend scopes every cart route to the authenticated user (no
 * guest cart support server-side), while the app's actual cart
 * experience for both guests and logged-in users is the Zustand
 * `cartStore` (localStorage-backed). This service exists purely so
 * `cartStore` can best-effort mirror its state to the backend when a
 * real API is configured and the user is signed in — the store itself
 * remains the single source of truth the UI reads from.
 */
export const cartService = {
  async getCart(): Promise<Cart> {
    return getKey<Cart>(ENDPOINT, "cart");
  },

  async addItem(productId: string, quantity: number, variantId?: string): Promise<Cart> {
    return postKey<Cart>(`${ENDPOINT}/items`, "cart", { productId, variantId, quantity });
  },

  async updateItemQuantity(itemId: string, quantity: number): Promise<Cart> {
    return patchKey<Cart>(`${ENDPOINT}/items/${itemId}`, "cart", { quantity });
  },

  async removeItem(itemId: string): Promise<Cart> {
    return delKey<Cart>(`${ENDPOINT}/items/${itemId}`, "cart");
  },

  async clearCart(): Promise<void> {
    return del<void>(ENDPOINT);
  },

  async applyCoupon(code: string): Promise<Cart> {
    return postKey<Cart>(`${ENDPOINT}/coupon`, "cart", { code });
  },

  async removeCoupon(): Promise<Cart> {
    return delKey<Cart>(`${ENDPOINT}/coupon`, "cart");
  },
};
