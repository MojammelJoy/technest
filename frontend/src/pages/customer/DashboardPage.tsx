import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShoppingBag, Heart, Clock,
  ArrowRight, Package, CheckCircle2, Loader, Wallet, Gift,
} from "lucide-react";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { useOrders } from "@/hooks/useOrders";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import StatCard from "@/features/dashboard/components/StatCard";
import OrderStatusBadge from "@/features/dashboard/components/OrderStatusBadge";
import CartSummaryWidget from "@/features/dashboard/components/CartSummaryWidget";
import RecentActivityWidget from "@/features/dashboard/components/RecentActivityWidget";
import ProductCard from "@/components/shared/ProductCard";
import ErrorState from "@/components/shared/ErrorState";
import type { OrderStatus } from "@/types";

const UNSPENT_STATUSES: OrderStatus[] = ["cancelled", "refund_requested", "refunded", "failed"];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } },
};

export default function DashboardPage() {
  useSEO({ title: "My Account", noIndex: true });
  const user         = useAuthStore((s) => s.user);
  const wishCount    = useWishlistStore((s) => s.items.length);
  const { items: recentItems } = useRecentlyViewed();
  const { data: orders = [], isLoading: ordersLoading, error: ordersError, refetch: refetchOrders } = useOrders();

  const totalOrders     = orders.length;
  const pendingOrders   = orders.filter((o) => ["pending","confirmed","processing","shipped","out_for_delivery"].includes(o.status)).length;
  const completedOrders = orders.filter((o) => o.status === "delivered").length;
  const recentOrders    = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4);

  const totalSpending = orders
    .filter((o) => !UNSPENT_STATUSES.includes(o.status))
    .reduce((sum, o) => sum + o.total, 0);
  const rewardPoints = Math.floor(totalSpending);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8">
      {/* ── Welcome card ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8"
      >
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-10">
          <div className="absolute right-12 top-8 h-32 w-32 rounded-full border-4 border-white" />
          <div className="absolute right-24 top-20 h-16 w-16 rounded-xl border-2 border-white rotate-12" />
          <div className="absolute right-6 top-24 h-8 w-8 rounded-full bg-white/30" />
        </div>
        <div className="relative">
          <p className="text-sm font-medium text-white/70">{greeting},</p>
          <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
            {user?.firstName ?? "Customer"} 👋
          </h2>
          <p className="mt-2 text-sm text-white/70">
            Welcome to your TechNest dashboard. Manage your orders, profile, and preferences here.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to={ROUTES.PRODUCTS}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" /> Browse Products
            </Link>
            <Link
              to={ROUTES.MY_ORDERS}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <Package className="h-4 w-4" /> My Orders
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ── Stats grid ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {[
          { label: "Total Orders",     value: ordersLoading ? "—" : totalOrders,     icon: ShoppingBag,   color: "primary"  as const, href: ROUTES.MY_ORDERS },
          { label: "Active Orders",    value: ordersLoading ? "—" : pendingOrders,   icon: Loader,        color: "warning"  as const, href: ROUTES.MY_ORDERS },
          { label: "Delivered",        value: ordersLoading ? "—" : completedOrders, icon: CheckCircle2,  color: "success"  as const, href: ROUTES.MY_ORDERS },
          { label: "Wishlist Items",   value: wishCount,                             icon: Heart,         color: "info"     as const, href: ROUTES.WISHLIST  },
          { label: "Total Spending",   value: ordersLoading ? "—" : formatCurrency(totalSpending), icon: Wallet, color: "primary" as const, href: ROUTES.MY_ORDERS },
          { label: "Reward Points",    value: ordersLoading ? "—" : rewardPoints.toLocaleString(),  icon: Gift,   color: "success" as const, href: ROUTES.MY_ORDERS },
        ].map(({ href, ...stat }) => (
          <motion.div key={stat.label} variants={itemVariants}>
            <Link to={href}>
              <StatCard {...stat} onClick={() => {}} />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Recent orders ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-border bg-card shadow-card"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
              <ShoppingBag className="h-4 w-4 text-primary" />
            </div>
            <h3 className="font-bold text-foreground">Recent Orders</h3>
          </div>
          <Link
            to={ROUTES.MY_ORDERS}
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {ordersError ? (
          <ErrorState type="generic" onRetry={() => refetchOrders()} className="rounded-none border-0 shadow-none" />
        ) : ordersLoading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex items-center gap-4 p-5 animate-pulse">
                <div className="h-12 w-12 rounded-xl bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded bg-muted" />
                  <div className="h-3 w-48 rounded bg-muted" />
                </div>
                <div className="h-6 w-20 rounded-full bg-muted" />
              </div>
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm font-medium text-foreground">No orders yet</p>
            <p className="text-xs text-muted-foreground">Your order history will appear here.</p>
            <Link to={ROUTES.PRODUCTS} className="text-xs font-semibold text-primary hover:underline">
              Start shopping →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                to={ROUTES.ORDER_DETAIL(order.id)}
                className="flex items-center gap-4 p-5 transition-colors hover:bg-accent/40"
              >
                {/* First item image */}
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/30">
                  {order.items[0] && (
                    <img
                      src={order.items[0].productImage}
                      alt={order.items[0].productName}
                      className="h-full w-full object-contain p-1"
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.items.length} item{order.items.length !== 1 ? "s" : ""} ·{" "}
                    {formatRelativeTime(order.createdAt)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <OrderStatusBadge status={order.status} size="sm" />
                  <p className="text-sm font-bold text-foreground">{formatCurrency(order.total)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── Cart summary + Recent activity ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="grid gap-4 lg:grid-cols-2"
      >
        <CartSummaryWidget />
        <RecentActivityWidget orders={orders} />
      </motion.div>

      {/* ── Recently viewed ── */}
      {recentItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted">
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
              <h3 className="font-bold text-foreground">Recently Viewed</h3>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {recentItems.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={() => {}}
              />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
