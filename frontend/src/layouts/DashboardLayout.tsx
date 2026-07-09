import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import DashboardSidebar from "@/components/layout/DashboardSidebar";
import Breadcrumb from "@/components/shared/Breadcrumb";
import ScrollToTop from "@/app/ScrollToTop";
import { ROUTES } from "@/constants";

const BREADCRUMB_LABELS: Record<string, string> = {
  [ROUTES.DASHBOARD]:       "My Account",
  [ROUTES.PROFILE]:         "My Profile",
  [ROUTES.MY_ORDERS]:       "My Orders",
  [ROUTES.WISHLIST]:        "Wishlist",
  [ROUTES.SAVED_ITEMS]:     "Saved Items",
  [ROUTES.ADDRESSES]:       "Addresses",
  [ROUTES.ACCOUNT_SETTINGS]: "Settings",
  [ROUTES.ACCOUNT_SECURITY]: "Security",
};

function getDashboardBreadcrumbItems(pathname: string) {
  if (pathname === ROUTES.DASHBOARD) return [{ label: "My Account" }];

  if (pathname.startsWith(`${ROUTES.MY_ORDERS}/`)) {
    return [
      { label: "My Account", href: ROUTES.DASHBOARD },
      { label: "My Orders", href: ROUTES.MY_ORDERS },
      { label: "Order Details" },
    ];
  }

  const label = BREADCRUMB_LABELS[pathname] ?? "My Account";
  return [{ label: "My Account", href: ROUTES.DASHBOARD }, { label }];
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const breadcrumbItems = getDashboardBreadcrumbItems(location.pathname);

  /* Close mobile sidebar on route change */
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <ScrollToTop />
      <Navbar />

      <div className="container mx-auto flex flex-1 gap-8 py-8">
        {/* Desktop sidebar */}
        <DashboardSidebar className="hidden w-64 shrink-0 lg:flex" />

        {/* Mobile sidebar toggle */}
        <div className="lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="mb-4 flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
          >
            <Menu className="h-4 w-4" />
            Account Menu
          </button>

          <AnimatePresence>
            {sidebarOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSidebarOpen(false)}
                  className="fixed inset-0 z-modal bg-background/60 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 25 }}
                  className="fixed left-0 top-0 z-modal flex h-full w-72 flex-col bg-card p-6 shadow-modal"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <h2 className="font-semibold">My Account</h2>
                    <button
                      onClick={() => setSidebarOpen(false)}
                      aria-label="Close account menu"
                      className="rounded-lg p-1.5 hover:bg-accent"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <DashboardSidebar className="flex" />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          <Breadcrumb items={breadcrumbItems} className="mb-5" />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
