/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_URL: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_USE_MOCK_DATA: string;
  readonly VITE_GA_TRACKING_ID: string;
  readonly VITE_FEATURE_REVIEWS: string;
  readonly VITE_FEATURE_WISHLIST: string;
  readonly VITE_FEATURE_COMPARE: string;
  readonly VITE_FEATURE_LIVE_CHAT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
