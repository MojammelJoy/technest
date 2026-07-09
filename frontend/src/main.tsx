import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { toast } from "sonner";
import App from "./App";
import { queryClient } from "@/lib/queryClient";
import { env } from "@/config/env";
import "@/styles/globals.css";

/* ── Global safety net ──
   Catches errors that never reach a try/catch or React's ErrorBoundary
   (e.g. a rejected promise nobody awaited). Logged either way; only
   unhandled rejections also surface a toast, since a raw `error` event
   is often noise from browser extensions / third-party scripts. */
window.addEventListener("unhandledrejection", (event) => {
  console.error("[TechNest] Unhandled promise rejection:", event.reason);
  toast.error("Something went wrong", {
    description: "An unexpected error occurred. Please try again.",
  });
});
window.addEventListener("error", (event) => {
  console.error("[TechNest] Uncaught error:", event.error ?? event.message);
});

const root = document.getElementById("root");

if (!root) {
  throw new Error(
    "[TechNest] Root element not found. Make sure index.html contains <div id='root'></div>"
  );
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
        {env.IS_DEV && (
          <ReactQueryDevtools
            initialIsOpen={false}
            buttonPosition="bottom-right"
          />
        )}
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>
);
