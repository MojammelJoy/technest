import axios, {
  type AxiosInstance,
  type AxiosError,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { toast } from "sonner";
import { env } from "@/config/env";
import { STORAGE_KEYS } from "@/constants";
import { storage } from "@/lib/utils";

/* Every endpoint responds with this envelope (see backend's sendSuccess/
   sendError in utils/apiResponse.ts) — success responses wrap the real
   payload in `data`, errors wrap their message in `error.message`. */
interface SuccessEnvelope<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

interface ErrorEnvelope {
  success: false;
  error: {
    message: string;
    details?: unknown;
  };
}

type RetriableConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _retryCount?: number;
};

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 500;

function isRetriableMethod(method?: string): boolean {
  return method?.toLowerCase() === "get";
}

function isRetriableError(error: AxiosError): boolean {
  /* No response at all = network error/timeout — worth a retry.
     5xx = transient server error — worth a retry.
     Anything else (4xx) is the caller's fault; retrying won't help. */
  if (!error.response) return true;
  return error.response.status >= 500;
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ── Create Axios instance ── */
const api: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  /* Required so the browser sends the httpOnly refresh-token cookie the
     backend sets on login — the refresh token itself is never exposed
     to JS, only transported automatically via this cookie. */
  withCredentials: true,
});

/* ── Request interceptor — attach access token ── */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

/* ── Response interceptor — unwrap envelope, refresh token, retry, errors ── */
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

function onRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

function forceLogout() {
  storage.remove(STORAGE_KEYS.AUTH_TOKEN);
  storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
  window.location.href = "/auth/login";
}

api.interceptors.response.use(
  (response: AxiosResponse<SuccessEnvelope<unknown>>) => response,
  async (error: AxiosError<ErrorEnvelope>) => {
    const originalRequest = error.config as RetriableConfig | undefined;

    /* ── 401: attempt a token refresh, then replay the original request ──
       The refresh token itself lives only in an httpOnly cookie (sent
       automatically via withCredentials) — there is nothing to read from
       localStorage before attempting this. */
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((newToken) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post<SuccessEnvelope<{ accessToken: string }>>(
          `${env.API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = response.data.data.accessToken;

        storage.set(STORAGE_KEYS.AUTH_TOKEN, newToken);
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        onRefreshed(newToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        refreshSubscribers = [];
        forceLogout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    /* ── Retry transient failures (network errors, timeouts, 5xx) on
       idempotent (GET) requests before giving up ── */
    if (originalRequest && isRetriableMethod(originalRequest.method) && isRetriableError(error)) {
      const retryCount = originalRequest._retryCount ?? 0;
      if (retryCount < MAX_RETRIES) {
        originalRequest._retryCount = retryCount + 1;
        await delay(RETRY_DELAY_MS * (retryCount + 1));
        return api(originalRequest);
      }
    }

    /* ── Extract error message from the backend's error envelope ── */
    const message =
      error.response?.data?.error?.message ??
      error.message ??
      "Something went wrong. Please try again.";

    const statusCode = error.response?.status;

    /* ── No response at all: network failure, timeout, CORS, offline ── */
    if (!error.response) {
      toast.error(
        error.code === "ECONNABORTED" ? "Request timed out" : "Connection error",
        {
          description: "Please check your internet connection and try again.",
        }
      );
    }

    /* ── Show toast for server errors (5xx) ── */
    if (statusCode && statusCode >= 500) {
      toast.error("Server Error", {
        description: "Something went wrong on our end. Please try again later.",
      });
    }

    /* ── 403: Forbidden ── */
    if (statusCode === 403) {
      toast.error("Access Denied", {
        description: "You don't have permission to perform this action.",
      });
    }

    /* ── 404: Not Found — let component handle ── */
    /* ── 422: Validation Error — let form handle ── */

    const enhancedError = {
      ...error,
      message,
      statusCode,
      errors: error.response?.data?.error?.details,
    };

    return Promise.reject(enhancedError);
  }
);

export default api;

/* ── Typed request helpers — unwrap the `{ success, data }` envelope ── */
export const get = <T>(url: string, params?: Record<string, unknown>) =>
  api.get<SuccessEnvelope<T>>(url, { params }).then((res) => res.data.data);

export const post = <T>(url: string, data?: unknown) =>
  api.post<SuccessEnvelope<T>>(url, data).then((res) => res.data.data);

export const put = <T>(url: string, data?: unknown) =>
  api.put<SuccessEnvelope<T>>(url, data).then((res) => res.data.data);

export const patch = <T>(url: string, data?: unknown) =>
  api.patch<SuccessEnvelope<T>>(url, data).then((res) => res.data.data);

export const del = <T>(url: string) =>
  api.delete<SuccessEnvelope<T>>(url).then((res) => res.data.data);

/* ── Named-key helpers ──
   Every backend controller nests its actual payload one level deeper
   under a named key instead of returning it bare — e.g. GET /categories
   responds `{ success, data: { categories: [...] } }`, not
   `{ success, data: [...] }` (see sendSuccess() call sites in
   backend/src/controllers/*.ts). `get`/`post`/`patch`/`del` above only
   unwrap the outer envelope, so callers need one more unwrap for that
   named key — these do both in one step. */
export const getKey = <T>(url: string, key: string, params?: Record<string, unknown>) =>
  get<Record<string, unknown>>(url, params).then((data) => data[key] as T);

export const postKey = <T>(url: string, key: string, body?: unknown) =>
  post<Record<string, unknown>>(url, body).then((data) => data[key] as T);

export const patchKey = <T>(url: string, key: string, body?: unknown) =>
  patch<Record<string, unknown>>(url, body).then((data) => data[key] as T);

export const delKey = <T>(url: string, key: string) =>
  del<Record<string, unknown>>(url).then((data) => data[key] as T);

/* Same idea for paginated list endpoints, which additionally need the
   sibling `meta.pagination` field that plain `get()` discards entirely
   (it only returns `res.data.data`). */
export const getPaginated = async <T>(
  url: string,
  key: string,
  params?: Record<string, unknown>
): Promise<{ data: T[]; meta: import("@/types").PaginationMeta }> => {
  const res = await api.get<
    SuccessEnvelope<Record<string, unknown>> & { meta?: { pagination?: import("@/types").PaginationMeta } }
  >(url, { params });
  return {
    data: (res.data.data[key] as T[]) ?? [],
    meta: res.data.meta?.pagination ?? { page: 1, limit: 0, total: 0, totalPages: 0, hasNext: false, hasPrev: false },
  };
};
