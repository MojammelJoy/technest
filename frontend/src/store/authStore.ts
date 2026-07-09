import { create } from "zustand";
import { persist, createJSONStorage, subscribeWithSelector } from "zustand/middleware";
import { STORAGE_KEYS } from "@/constants";
import { storage } from "@/lib/utils";
import type { UserProfile, AuthTokens } from "@/types";

interface AuthStore {
  /* State */
  user: UserProfile | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;

  /* Actions */
  setTokens: (tokens: AuthTokens) => void;
  login: (user: UserProfile, tokens: AuthTokens) => void;
  logout: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;

  /* Selectors */
  isAdmin: () => boolean;
  displayName: () => string;
  initials: () => string;
}

export const useAuthStore = create<AuthStore>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        /* ── Initial State ── */
        user: null,
        tokens: null,
        isAuthenticated: false,

        /* ── Actions ── */
        setTokens: (tokens) => {
          set({ tokens });
          // Also persist access token separately for axios interceptors
          storage.set(STORAGE_KEYS.AUTH_TOKEN, tokens.accessToken);
          storage.set(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
        },

        login: (user, tokens) => {
          storage.set(STORAGE_KEYS.AUTH_TOKEN, tokens.accessToken);
          storage.set(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
          set({
            user,
            tokens,
            isAuthenticated: true,
          });
        },

        logout: () => {
          storage.remove(STORAGE_KEYS.AUTH_TOKEN);
          storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
          storage.remove(STORAGE_KEYS.USER);
          set({
            user: null,
            tokens: null,
            isAuthenticated: false,
          });
        },

        updateUser: (updates) => {
          const { user } = get();
          if (!user) return;
          set({ user: { ...user, ...updates } });
        },

        /* ── Selectors ── */
        isAdmin: () => {
          const { user } = get();
          return user?.role === "admin" || user?.role === "superadmin";
        },

        displayName: () => {
          const { user } = get();
          if (!user) return "Guest";
          return user.displayName || `${user.firstName} ${user.lastName}`;
        },

        initials: () => {
          const { user } = get();
          if (!user) return "G";
          return `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
        },
      }),
      {
        name: STORAGE_KEYS.USER,
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({
          user: state.user,
          tokens: state.tokens,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    )
  )
);
