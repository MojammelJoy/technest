/* ──────────────────────────────────────────────────────────
   Environment Configuration
   All env vars validated and typed here — imported everywhere else
────────────────────────────────────────────────────────── */

function getEnv(key: string, fallback?: string): string {
  const value = import.meta.env[key] as string | undefined;
  if (!value && fallback === undefined) {
    console.warn(`[TechNest] Missing env variable: ${key}. Using empty string.`);
    return "";
  }
  return value ?? fallback ?? "";
}

export const env = {
  /** The base URL of the API backend */
  API_BASE_URL: getEnv("VITE_API_BASE_URL", "https://api.technest.com/v1"),

  /** App environment */
  MODE: import.meta.env.MODE as "development" | "production" | "test",
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,

  /** App URL */
  APP_URL: getEnv("VITE_APP_URL", "http://localhost:5173"),

  /** Enable mock data (no real API needed) */
  USE_MOCK_DATA: getEnv("VITE_USE_MOCK_DATA", "true") === "true",

  /** Analytics */
  GA_TRACKING_ID: getEnv("VITE_GA_TRACKING_ID", ""),

  /** Feature flags */
  FEATURES: {
    REVIEWS: getEnv("VITE_FEATURE_REVIEWS", "true") === "true",
    WISHLIST: getEnv("VITE_FEATURE_WISHLIST", "true") === "true",
    COMPARE: getEnv("VITE_FEATURE_COMPARE", "false") === "true",
    LIVE_CHAT: getEnv("VITE_FEATURE_LIVE_CHAT", "false") === "true",
  },
} as const;
