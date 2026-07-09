import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { ROUTES } from "@/constants";
import OrderStatusBadge from "./OrderStatusBadge";
import type { Order } from "@/types";

interface RecentActivityWidgetProps {
  orders: Order[];
  limit?: number;
}

export default function RecentActivityWidget({ orders, limit = 5 }: RecentActivityWidgetProps) {
  const events = orders
    .flatMap((order) =>
      order.timeline.map((event) => ({
        ...event,
        orderId: order.id,
        orderNumber: order.orderNumber,
      }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);

  return (
    <div className="rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted">
          <Clock className="h-4 w-4 text-muted-foreground" />
        </div>
        <h3 className="font-bold text-foreground">Recent Activity</h3>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <p className="text-sm font-medium text-foreground">No recent activity</p>
          <p className="text-xs text-muted-foreground">Your order updates will show up here.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {events.map((event, i) => (
            <Link
              key={`${event.orderId}-${i}`}
              to={ROUTES.ORDER_DETAIL(event.orderId)}
              className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-accent/40"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground">
                  <span className="font-semibold">{event.orderNumber}</span>{" "}
                  {event.note ?? `marked as ${event.status.replace(/_/g, " ")}`}
                </p>
                <p className="text-xs text-muted-foreground">{formatRelativeTime(event.timestamp)}</p>
              </div>
              <OrderStatusBadge status={event.status} size="sm" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
