import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, ChevronRight, Ban } from "lucide-react";
import { useOrders, useCancelOrder } from "@/hooks/useOrders";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import DashboardPageHeader from "@/features/dashboard/components/DashboardPageHeader";
import OrderStatusBadge from "@/features/dashboard/components/OrderStatusBadge";
import ErrorState from "@/components/shared/ErrorState";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import SearchInput from "@/components/shared/SearchInput";
import type { OrderStatus } from "@/types";

const CANCELLABLE_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing"];

const STATUS_FILTERS: { label: string; value: OrderStatus | "all" }[] = [
  { label: "All",       value: "all"       },
  { label: "Active",    value: "processing" },
  { label: "Shipped",   value: "shipped"   },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Refunded",  value: "refunded"  },
];

function OrderCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="h-4 w-32 rounded bg-muted" />
        <div className="h-6 w-20 rounded-full bg-muted" />
      </div>
      <div className="flex gap-3">
        <div className="h-14 w-14 rounded-xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded bg-muted" />
          <div className="h-3 w-1/2 rounded bg-muted" />
        </div>
        <div className="h-6 w-16 rounded bg-muted" />
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  useSEO({ title: "My Orders", noIndex: true });
  const { data: orders = [], isLoading, error, refetch } = useOrders();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [cancelTarget, setCancelTarget] = useState<{ id: string; orderNumber: string } | null>(null);
  const cancelOrder = useCancelOrder();

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        statusFilter === "all" ||
        o.status === statusFilter ||
        (statusFilter === "processing" &&
          ["pending","confirmed","processing","out_for_delivery"].includes(o.status));

      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.items.some((i) => i.productName.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, search]);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My Orders"
        subtitle={`${orders.length} order${orders.length !== 1 ? "s" : ""} in your history`}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by order number or product name…"
          className="flex-1"
        />
      </div>

      {/* Status tabs */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
        {STATUS_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setStatusFilter(value)}
            className={`flex-none rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              statusFilter === value
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {error && <ErrorState type="generic" onRetry={() => refetch()} />}

        {!error && isLoading && Array.from({ length: 3 }, (_, i) => <OrderCardSkeleton key={i} />)}

        {!error && !isLoading && sorted.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-secondary/20 py-16 text-center"
          >
            <Package className="h-12 w-12 text-muted-foreground/40" />
            <div>
              <p className="font-semibold text-foreground">No orders found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {search || statusFilter !== "all"
                  ? "Try adjusting your search or filters."
                  : "You haven't placed any orders yet."}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to={ROUTES.PRODUCTS}>Browse Products</Link>
            </Button>
          </motion.div>
        )}

        {!error && !isLoading && sorted.map((order, i) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, type: "spring", stiffness: 260, damping: 24 }}
          >
            <Link
              to={ROUTES.ORDER_DETAIL(order.id)}
              className="group block rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:border-primary/30 hover:shadow-elevated"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">Order Number</p>
                  <p className="mt-0.5 font-bold text-foreground">{order.orderNumber}</p>
                </div>
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={order.status} />
                  {CANCELLABLE_STATUSES.includes(order.status) && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setCancelTarget({ id: order.id, orderNumber: order.orderNumber });
                      }}
                      aria-label="Cancel order"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground transition-all hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
                    >
                      <Ban className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Items preview */}
              <div className="flex items-center gap-3">
                {/* Thumbnails (max 3) */}
                <div className="flex -space-x-2">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <div
                      key={item.id}
                      className="relative h-12 w-12 overflow-hidden rounded-xl border-2 border-background bg-secondary/30 shadow-sm"
                      style={{ zIndex: order.items.length - idx }}
                    >
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-full w-full object-contain p-1"
                        loading="lazy"
                      />
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-background bg-secondary text-xs font-bold text-muted-foreground shadow-sm">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold text-foreground">
                    {order.items[0].productName}
                    {order.items.length > 1 && ` + ${order.items.length - 1} more`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Placed {formatRelativeTime(order.createdAt)}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-black text-foreground">{formatCurrency(order.total)}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.items.reduce((s, i) => s + i.quantity, 0)} items
                  </p>
                </div>
              </div>

              {/* Tracking hint */}
              {order.trackingNumber && (
                <div className="mt-3 border-t border-border pt-3">
                  <p className="text-xs text-muted-foreground">
                    Tracking: <span className="font-mono font-semibold text-foreground">{order.trackingNumber}</span>
                  </p>
                </div>
              )}
            </Link>
          </motion.div>
        ))}
      </div>

      <ConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancel this order?"
        description={
          cancelTarget
            ? `Order ${cancelTarget.orderNumber} will be cancelled and cannot be undone. Refunds (if applicable) will be processed to your original payment method.`
            : ""
        }
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
        variant="destructive"
        isLoading={cancelOrder.isPending}
        onConfirm={() => {
          if (!cancelTarget) return;
          cancelOrder.mutate(
            { orderId: cancelTarget.id },
            { onSuccess: () => setCancelTarget(null) }
          );
        }}
      />
    </div>
  );
}
