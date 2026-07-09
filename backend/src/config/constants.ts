/* Business-logic constants that aren't deployment-specific config (those
   belong in env vars instead) — kept here so magic numbers don't get
   scattered across services. */
export const AUTH = {
  BCRYPT_SALT_ROUNDS: 12,

  EMAIL_VERIFICATION_TOKEN_TTL_MS: 24 * 60 * 60 * 1000, // 24 hours
  PASSWORD_RESET_TOKEN_TTL_MS: 60 * 60 * 1000, // 1 hour

  REFRESH_TOKEN_COOKIE_NAME: "refreshToken",
  ACCESS_TOKEN_COOKIE_NAME: "accessToken",

  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
} as const;

/* Checkout math mirrors the frontend's cartStore.ts / CheckoutPage.tsx
   exactly (same constants, same formula) so a real backend order total
   never disagrees with what the customer was shown before placing it. */
export const SHIPPING_OPTIONS = [
  { id: "standard", name: "Standard Delivery", description: "5-7 business days", price: 5.99, estimatedDays: 7 },
  { id: "express", name: "Express Delivery", description: "2-3 business days", price: 12.99, estimatedDays: 3 },
  { id: "overnight", name: "Overnight Delivery", description: "Next business day", price: 24.99, estimatedDays: 1 },
] as const;

export type ShippingMethodId = (typeof SHIPPING_OPTIONS)[number]["id"];

export const CHECKOUT = {
  TAX_RATE: 0.08,
  FREE_SHIPPING_THRESHOLD: 100,
  COD_SURCHARGE: 2,
  COD_SURCHARGE_THRESHOLD: 50,
} as const;

export const UPLOAD = {
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5MB per file
  MAX_FILES_PER_UPLOAD: 10,
  ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp", "image/gif"] as readonly string[],
} as const;

export const JOBS = {
  /* COD orders are deliberately excluded — they're meant to stay PENDING
     until delivery, unlike a gateway order that never got paid for. */
  STALE_ORDER_THRESHOLD_HOURS: 24,
  CRON: {
    CLEANUP_EXPIRED_TOKENS: "0 3 * * *", // 3am daily
    DEACTIVATE_EXPIRED_COUPONS: "0 2 * * *", // 2am daily
    CANCEL_STALE_PENDING_ORDERS: "0 * * * *", // hourly
  },
} as const;

