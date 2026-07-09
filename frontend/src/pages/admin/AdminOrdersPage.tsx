import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Eye, ShoppingBag } from "lucide-react";
import { orders } from "@/data";
import { useSEO } from "@/hooks/useSEO";
import { formatCurrency, formatDate, formatRelativeTime, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import AdminDataTable, { type Column } from "@/features/admin/components/AdminDataTable";
import OrderStatusBadge from "@/features/dashboard/components/OrderStatusBadge";
import SearchInput from "@/components/shared/SearchInput";
import type { Order, OrderStatus } from "@/types";

function OrderDetailModal({ order, onClose }: { order: Order; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-modal flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Order ${order.orderNumber}`}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-modal"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-foreground">{order.orderNumber}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <OrderStatusBadge status={order.status} size="sm" />
            <button onClick={onClose} aria-label="Close" className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 text-sm">
          <div className="rounded-2xl border border-border bg-secondary/20 p-3.5">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Customer</p>
            <p className="font-semibold text-foreground">{order.customer.displayName}</p>
            <p className="text-xs text-muted-foreground">{order.customer.email}</p>
          </div>

          <div className="rounded-2xl border border-border bg-secondary/20 p-3.5">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Shipping Address</p>
            <p className="text-xs text-muted-foreground">
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}<br />
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
              {order.shippingAddress.country}
            </p>
            {order.trackingNumber && (
              <p className="mt-2 text-xs text-muted-foreground">
                Tracking: <span className="font-mono font-semibold text-foreground">{order.trackingNumber}</span>
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border">
            <div className="border-b border-border px-3.5 py-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
              </p>
            </div>
            <div className="divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 px-3.5 py-2.5">
                  <img src={item.productImage} alt={item.productName} className="h-10 w-10 shrink-0 rounded-lg border border-border bg-secondary/30 object-contain p-1" loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-xs font-semibold text-foreground">{item.productName}</p>
                    <p className="text-[11px] text-muted-foreground">{formatCurrency(item.unitPrice)} × {item.quantity}</p>
                  </div>
                  <p className="shrink-0 text-xs font-bold text-foreground">{formatCurrency(item.totalPrice)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 rounded-2xl border border-border bg-secondary/20 p-3.5 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-semibold text-foreground">{formatCurrency(order.subtotal)}</span></div>
            {(order.discount ?? 0) > 0 && (
              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="font-semibold text-success">−{formatCurrency(order.discount ?? 0)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-semibold text-foreground">{order.shippingCost === 0 ? "Free" : formatCurrency(order.shippingCost)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="font-semibold text-foreground">{formatCurrency(order.tax)}</span></div>
            <div className="flex justify-between border-t border-border pt-1.5"><span className="font-bold text-foreground">Total</span><span className="font-black text-foreground">{formatCurrency(order.total)}</span></div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const ALL_STATUSES: { label: string; value: OrderStatus | "all" }[] = [
  { label: "All",       value: "all"       },
  { label: "Pending",   value: "pending"   },
  { label: "Processing", value: "processing" },
  { label: "Shipped",   value: "shipped"   },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Refunded",  value: "refunded"  },
];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending:    "confirmed",
  confirmed:  "processing",
  processing: "shipped",
  shipped:    "out_for_delivery",
  out_for_delivery: "delivered",
};

export default function AdminOrdersPage() {
  useSEO({ title: "Manage Orders", noIndex: true });
  const [search, setSearch]         = useState("");
  const [statusFilter, setStatus]   = useState<OrderStatus | "all">("all");
  const [localOrders, setLocalOrders] = useState(orders);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return localOrders.filter((o) => {
      const matchQ = !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.displayName.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q);
      const matchS = statusFilter === "all" || o.status === statusFilter;
      return matchQ && matchS;
    });
  }, [localOrders, search, statusFilter]);

  const handleAdvanceStatus = useCallback((id: string, current: OrderStatus) => {
    const next = NEXT_STATUS[current];
    if (!next) return;
    setLocalOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: next, updatedAt: new Date().toISOString() }
          : o
      )
    );
  }, []);

  const columns: Column<Order>[] = useMemo(() => [
    {
      key: "orderNumber", header: "Order", sortable: true, width: "180px",
      render: (row) => (
        <div>
          <p className="text-xs font-bold text-foreground">{row.orderNumber}</p>
          <p className="text-[10px] text-muted-foreground">{formatRelativeTime(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "customer", header: "Customer",
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-foreground">{row.customer.displayName}</p>
          <p className="text-[10px] text-muted-foreground">{row.customer.email}</p>
        </div>
      ),
    },
    {
      key: "items", header: "Items", align: "center",
      render: (row) => (
        <div className="flex items-center justify-center -space-x-1.5">
          {row.items.slice(0, 3).map((item) => (
            <img
              key={item.id}
              src={item.productImage}
              alt={item.productName}
              className="h-7 w-7 rounded-lg border border-background bg-secondary/30 object-contain p-0.5"
              loading="lazy"
            />
          ))}
          {row.items.length > 3 && (
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-background bg-secondary text-[9px] font-bold text-muted-foreground">
              +{row.items.length - 3}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "total", header: "Total", sortable: true, align: "right",
      render: (row) => <span className="text-xs font-bold text-foreground">{formatCurrency(row.total)}</span>,
    },
    {
      key: "paymentStatus", header: "Payment",
      render: (row) => (
        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold capitalize", {
          "bg-success/10 text-success":     row.paymentStatus === "paid",
          "bg-warning/10 text-warning":     row.paymentStatus === "pending",
          "bg-destructive/10 text-destructive": row.paymentStatus === "failed",
          "bg-muted text-muted-foreground": row.paymentStatus === "refunded",
        })}>
          {row.paymentStatus}
        </span>
      ),
    },
    {
      key: "status", header: "Status", sortable: true,
      render: (row) => <OrderStatusBadge status={row.status} size="sm" />,
    },
    {
      key: "actions", header: "Actions", align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          {NEXT_STATUS[row.status] && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2 text-[11px]"
              onClick={() => handleAdvanceStatus(row.id, row.status)}
            >
              → {NEXT_STATUS[row.status]?.split("_").join(" ")}
            </Button>
          )}
          <Button
            size="icon-sm" variant="ghost" className="h-7 w-7"
            onClick={() => setExpandedId((prev) => (prev === row.id ? null : row.id))}
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ], [handleAdvanceStatus]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">{localOrders.length} total orders</p>
      </div>

      {/* Status filter tabs */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {ALL_STATUSES.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setStatus(value)}
            className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all", {
              "bg-primary text-white shadow-sm": statusFilter === value,
              "border border-border text-muted-foreground hover:text-foreground": statusFilter !== value,
            })}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search order, customer…"
        className="max-w-sm"
      />

      {/* Table — typed as Record<string,unknown> for AdminDataTable */}
      <AdminDataTable
        columns={columns as unknown as Column<Record<string, unknown>>[]}
        data={filtered as unknown as Record<string, unknown>[]}
        keyField="id"
        pageSize={8}
        emptyState={
          <div className="flex flex-col items-center gap-3 py-8">
            <ShoppingBag className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No orders found</p>
          </div>
        }
      />

      <AnimatePresence>
        {expandedId && (() => {
          const order = localOrders.find((o) => o.id === expandedId);
          return order ? (
            <OrderDetailModal order={order} onClose={() => setExpandedId(null)} />
          ) : null;
        })()}
      </AnimatePresence>
    </div>
  );
}
