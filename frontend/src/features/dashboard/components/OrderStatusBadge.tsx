import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

interface OrderStatusBadgeProps {
  status: OrderStatus;
  size?: "sm" | "default";
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  pending:          { label: "Pending",          className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  confirmed:        { label: "Confirmed",        className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  processing:       { label: "Processing",       className: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400" },
  shipped:          { label: "Shipped",          className: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400" },
  out_for_delivery: { label: "Out for Delivery", className: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400" },
  delivered:        { label: "Delivered",        className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  cancelled:        { label: "Cancelled",        className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  refund_requested: { label: "Refund Requested", className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  refunded:         { label: "Refunded",         className: "bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-400" },
  failed:           { label: "Failed",           className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

export default function OrderStatusBadge({ status, size = "default" }: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? { label: status, className: "bg-muted text-muted-foreground" };

  return (
    <span className={cn(
      "inline-flex items-center rounded-full font-semibold",
      size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
      config.className
    )}>
      {config.label}
    </span>
  );
}
