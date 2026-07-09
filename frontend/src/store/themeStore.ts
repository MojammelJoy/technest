import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { STORAGE_KEYS } from "@/constants";
import type { Theme } from "@/types";

interface ThemeState {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  initializeTheme: () => (() => void) | void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveTheme(theme: Theme): "light" | "dark" {
  if (theme === "system") return getSystemTheme();
  return theme;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "system",
      resolvedTheme: getSystemTheme(),

      initializeTheme: () => {
        const { theme } = get();
        set({ resolvedTheme: resolveTheme(theme) });

        if (typeof window === "undefined") return;

        /* Always listen for OS theme changes — the handler checks whether
           "system" is the active theme at the time of the event, so this
           stays correct even if the user switches to "system" later (e.g.
           from Settings) rather than only at initial app load. */
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handler = (e: MediaQueryListEvent) => {
          if (get().theme === "system") {
            set({ resolvedTheme: e.matches ? "dark" : "light" });
          }
        };
        mediaQuery.addEventListener("change", handler);
        return () => mediaQuery.removeEventListener("change", handler);
      },

      setTheme: (theme: Theme) => {
        const resolved = resolveTheme(theme);
        set({ theme, resolvedTheme: resolved });
      },

      toggleTheme: () => {
        const { resolvedTheme } = get();
        const newTheme: "light" | "dark" =
          resolvedTheme === "dark" ? "light" : "dark";
        set({ theme: newTheme, resolvedTheme: newTheme });
      },
    }),
    {
      name: STORAGE_KEYS.THEME,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);
