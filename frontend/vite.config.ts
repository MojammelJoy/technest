import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  build: {
    target: "es2020",
    sourcemap: false,

    rollupOptions: {
      output: {
        manualChunks: {
          /* React runtime */
          "react-vendor": ["react", "react-dom"],

          /* Routing */
          "router":       ["react-router-dom"],

          /* State management */
          "state":        ["zustand"],

          /* Data fetching */
          "query":        ["@tanstack/react-query"],

          /* Animation */
          "motion":       ["framer-motion"],

          /* Charts */
          "charts":       ["recharts"],

          /* Form handling */
          "forms":        ["react-hook-form", "@hookform/resolvers", "zod"],

          /* HTTP client */
          "http":         ["axios"],

          /* Utilities */
          "utils":        ["clsx", "tailwind-merge", "class-variance-authority"],

          /* UI primitives — otherwise bundled into every route's own chunk */
          "ui": [
            "lucide-react",
            "@radix-ui/react-avatar",
            "@radix-ui/react-checkbox",
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-label",
            "@radix-ui/react-progress",
            "@radix-ui/react-select",
            "@radix-ui/react-separator",
            "@radix-ui/react-slider",
            "@radix-ui/react-slot",
            "@radix-ui/react-switch",
            "@radix-ui/react-tabs",
            "@radix-ui/react-tooltip",
          ],
        },
      },
    },

    chunkSizeWarningLimit: 600,
  },

  server: {
    port: 5173,
    host: true,
    open: true,
  },

  preview: {
    port: 4173,
    host: true,
  },

  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "@tanstack/react-query",
      "zustand",
      "framer-motion",
      "axios",
      "zod",
      "react-hook-form",
      "sonner",
      "recharts",
    ],
  },
});
