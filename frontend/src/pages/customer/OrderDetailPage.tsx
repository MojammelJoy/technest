import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft, Package, MapPin, CreditCard,
  Download, CheckCircle2, Clock, Truck,
  PackageCheck, XCircle, RotateCcw, Ban,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useOrder, useCancelOrder } from "@/hooks/useOrders";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";
import OrderStatusBadge from "@/features/dashboard/components/OrderStatusBadge";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { OrderStatus } from "@/types";

const CANCELLABLE_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing"];

const TIMELINE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  pending:          Clock,
  confirmed:        CheckCircle2,
  processing:       Package,
  shipped:          Truck,
  out_for_delivery: Truck,
  delivered:        PackageCheck,
  cancelled:        XCircle,
  refund_requested: RotateCcw,
  refunded:         RotateCcw,
};

const PAYMENT_LABELS: Record<string, string> = {
  card: "Credit / Debit Card", cod: "Cash on Delivery", paypal: "PayPal",
};

function OrderDetailSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-8 w-48 rounded bg-muted" />
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-3 h-4 w-24 rounded bg-muted" />
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-muted" />
              <div className="h-3 w-2/3 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading, error } = useOrder(id);
  const cancelOrder = useCancelOrder();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  useSEO({ title: order ? `Order ${order.orderNumber}` : "Order Details", noIndex: true });

  if (isLoading) return (
    <div className="space-y-6">
      <div className="h-8 w-32 animate-pulse rounded bg-muted" />
      <OrderDetailSkeleton />
    </div>
  );

  if (error || !order) return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <Package className="h-12 w-12 text-muted-foreground/40" />
      <p className="font-semibold text-foreground">Order not found</p>
      <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.MY_ORDERS)}>
        ← Back to Orders
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Back button */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Link
          to={ROUTES.MY_ORDERS}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Link>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-xl font-black text-foreground sm:text-2xl">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <Button variant="outline" size="sm" className="gap-2" onClick={() => window.print()}>
            <Download className="h-3.5 w-3.5" /> Invoice
          </Button>
          {CANCELLABLE_STATUSES.includes(order.status) && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-destructive hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
              onClick={() => setShowCancelConfirm(true)}
            >
              <Ban className="h-3.5 w-3.5" /> Cancel Order
            </Button>
          )}
        </div>
      </motion.div>

      <ConfirmDialog
        open={showCancelConfirm}
        onOpenChange={setShowCancelConfirm}
        title="Cancel this order?"
        description={`Order ${order.orderNumber} will be cancelled and cannot be undone. Refunds (if applicable) will be processed to your original payment method.`}
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
        variant="destructive"
        isLoading={cancelOrder.isPending}
        onConfirm={() => {
          cancelOrder.mutate(
            { orderId: order.id },
            { onSuccess: () => setShowCancelConfirm(false) }
          );
        }}
      />

      {/* Info cards */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {/* Shipping address */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="mb-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Shipping Address
            </p>
          </div>
          <p className="text-sm font-semibold text-foreground">
            {order.shippingAddress.firstName} {order.shippingAddress.lastName}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {order.shippingAddress.street}<br />
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
            {order.shippingAddress.country}
          </p>
        </div>

        {/* Payment */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="mb-3 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-primary" />
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Payment
            </p>
          </div>
          <p className="text-sm font-semibold text-foreground">
            {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Status:{" "}
            <span className={order.paymentStatus === "paid" ? "text-success font-semibold" : "text-warning"}>
              {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
            </span>
          </p>
          {order.trackingNumber && (
            <p className="mt-2 text-xs text-muted-foreground">
              Tracking: <span className="font-mono font-semibold text-foreground">{order.trackingNumber}</span>
            </p>
          )}
        </div>

        {/* Order summary */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="mb-3 flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Order Summary
            </p>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold text-foreground">{formatCurrency(order.subtotal)}</span>
            </div>
            {(order.discount ?? 0) > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span className="font-semibold text-success">−{formatCurrency(order.discount ?? 0)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-semibold text-foreground">
                {order.shippingCost === 0 ? "Free" : formatCurrency(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax</span>
              <span className="font-semibold text-foreground">{formatCurrency(order.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5">
              <span className="font-bold text-foreground">Total</span>
              <span className="font-black text-foreground">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Order timeline */}
      {order.timeline && order.timeline.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
        >
          <h3 className="mb-5 font-bold text-foreground">Order Timeline</h3>
          <div className="space-y-4">
            {order.timeline.map((event, i) => {
              const Icon = TIMELINE_ICONS[event.status] ?? Clock;
              const isLast = i === order.timeline.length - 1;
              return (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
                      isLast
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-secondary/30 text-muted-foreground"
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    {i < order.timeline.length - 1 && (
                      <div className="mt-1 w-0.5 flex-1 bg-border" />
                    )}
                  </div>
                  <div className="pb-4">
                    <p className={`text-sm font-semibold ${isLast ? "text-primary" : "text-foreground"}`}>
                      {event.status.split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")}
                    </p>
                    {event.note && (
                      <p className="text-xs text-muted-foreground">{event.note}</p>
                    )}
                    <p className="mt-0.5 text-[11px] text-muted-foreground/70">
                      {formatDate(event.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Order items */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-border bg-card shadow-card"
      >
        <div className="border-b border-border px-5 py-4">
          <h3 className="font-bold text-foreground">
            Order Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
          </h3>
        </div>
        <div className="divide-y divide-border">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/30">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  className="h-full w-full object-contain p-1.5"
                  loading="lazy"
                />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  to={ROUTES.PRODUCT_DETAIL(item.productSlug)}
                  className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary transition-colors"
                >
                  {item.productName}
                </Link>
                {item.variantName && (
                  <p className="text-xs text-muted-foreground">{item.variantName}</p>
                )}
                <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-foreground">{formatCurrency(item.totalPrice)}</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(item.unitPrice)} × {item.quantity}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
