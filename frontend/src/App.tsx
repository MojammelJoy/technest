import { useEffect } from "react";
import { Toaster } from "sonner";
import { AppRoutes } from "@/routes";
import { useThemeStore } from "@/store/themeStore";

export default function App() {
  const { theme, resolvedTheme, initializeTheme } = useThemeStore();

  /* ── Initialize theme on mount ── */
  useEffect(() => {
    return initializeTheme();
  }, [initializeTheme]);

  /* ── Apply theme class to <html> ── */
  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      resolvedTheme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme, resolvedTheme]);

  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-right"
        expand={false}
        richColors
        closeButton
        toastOptions={{
          duration: 4000,
          classNames: {
            toast:
              "font-sans text-sm rounded-xl border border-border shadow-elevated",
            title: "font-semibold",
            description: "text-muted-foreground",
          },
        }}
      />
    </>
  );
}
