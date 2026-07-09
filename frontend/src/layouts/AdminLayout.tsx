import { useEffect, useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, Bell, Search, Zap,
} from "lucide-react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import ScrollToTop from "@/app/ScrollToTop";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/constants";
import { getInitials } from "@/lib/utils";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  /* Close mobile sidebar on route change */
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <ScrollToTop />

      {/* Desktop sidebar */}
      <AdminSidebar className="hidden lg:flex" />

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-modal bg-background/60 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed left-0 top-0 z-modal flex h-full lg:hidden"
            >
              <AdminSidebar className="flex" />
              <button
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="absolute right-3 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Admin top bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-6">
          <div className="flex items-center gap-3">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb area */}
            <div className="flex items-center gap-2">
              <Link
                to={ROUTES.HOME}
                className="hidden items-center gap-1 text-xs text-muted-foreground hover:text-foreground sm:flex"
              >
                <Zap className="h-3 w-3" />
                TechNest
              </Link>
              <span className="hidden text-muted-foreground/40 sm:block">/</span>
              <span className="text-sm font-medium text-foreground">Admin</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <button aria-label="Search" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent">
              <Search className="h-4 w-4" />
            </button>

            {/* Notifications */}
            <button aria-label="Notifications" className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-primary" />
            </button>

            {/* User */}
            <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
              {getInitials(user?.displayName ?? "A")}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
