import { QueryClient } from "@tanstack/react-query";
import { CACHE_TIMES } from "@/constants";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      /* Data stays fresh for 5 minutes by default */
      staleTime: CACHE_TIMES.MEDIUM,

      /* Keep unused data in memory for 15 minutes */
      gcTime: CACHE_TIMES.LONG,

      /* Retry failed requests once before showing error */
      retry: (failureCount, error: unknown) => {
        // Don't retry 4xx client errors
        if (typeof error === "object" && error !== null && "statusCode" in error) {
          const statusCode = (error as { statusCode: number }).statusCode;
          if (statusCode >= 400 && statusCode < 500) return false;
        }
        return failureCount < 1;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),

      /* Don't refetch when window regains focus */
      refetchOnWindowFocus: false,

      /* Don't refetch on reconnect by default (prevent unnecessary requests) */
      refetchOnReconnect: "always",

      /* Refetch stale queries in background */
      refetchIntervalInBackground: false,
    },

    mutations: {
      /* Don't retry mutations by default */
      retry: false,
    },
  },
});
