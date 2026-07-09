import { Outlet, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/constants";
import ScrollToTop from "@/app/ScrollToTop";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";

export default function AuthLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return (
    <div className="min-h-dvh bg-background lg:flex">
      <ScrollToTop />

      {/* ── Left brand panel (desktop only) ── */}
      <div className="hidden w-[46%] shrink-0 lg:flex xl:w-[44%]">
        <AuthBrandPanel />
      </div>

      {/* ── Right form panel ── */}
      <div className="relative flex flex-1 flex-col">
        {/* Subtle gradient for mobile */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5 lg:hidden" />

        {/* Scroll area */}
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8 lg:px-12 xl:px-16">
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
            className="w-full max-w-[440px]"
          >
            <Outlet />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
