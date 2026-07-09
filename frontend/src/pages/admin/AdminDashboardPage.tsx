import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  DollarSign, ShoppingBag, Users, Package,
  TrendingUp, Clock, ShoppingCart,
} from "lucide-react";
import {
  dashboardStats, recentActivity, trafficSources,
} from "@/data";
import { ROUTES } from "@/constants";
import { useSEO } from "@/hooks/useSEO";
import { formatCurrency, formatCompactNumber } from "@/lib/utils";
import AdminStatsCard from "@/features/admin/components/AdminStatsCard";
import RevenueChart from "@/features/admin/components/RevenueChart";
import CategoryDistributionChart from "@/features/admin/components/CategoryDistributionChart";
import WeeklySalesChart from "@/features/admin/components/WeeklySalesChart";
import TopProductsTable from "@/features/admin/components/TopProductsTable";
import OrderStatusChart from "@/features/admin/components/OrderStatusChart";
import { getRecentOrders } from "@/data";
import OrderStatusBadge from "@/features/dashboard/components/OrderStatusBadge";

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp  = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } } };

const STATS = [
  { title: "Total Revenue",   value: `$${formatCompactNumber(dashboardStats.totalRevenue)}`,   change: dashboardStats.revenueGrowth,    icon: DollarSign,   color: "primary"  as const },
  { title: "Total Orders",    value: dashboardStats.totalOrders.toLocaleString(),              change: dashboardStats.ordersGrowth,     icon: ShoppingBag,  color: "info"     as const },
  { title: "Customers",       value: dashboardStats.totalCustomers.toLocaleString(),           change: dashboardStats.customersGrowth,  icon: Users,        color: "success"  as const },
  { title: "Total Products",  value: dashboardStats.totalProducts.toLocaleString(),            icon: Package,        color: "warning"  as const },
  { title: "Avg. Order Value", value: formatCurrency(dashboardStats.avgOrderValue),            change: 5.2,         icon: TrendingUp,  color: "primary"  as const },
  { title: "Conversion Rate", value: `${dashboardStats.conversionRate}%`,                     change: -0.4,        icon: ShoppingCart, color: "error"   as const },
];

function SectionCard({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-bold text-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export default function AdminDashboardPage() {
  useSEO({ title: "Admin Dashboard", noIndex: true });
  const recentOrders = getRecentOrders(5);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          TechNest store overview — real-time analytics and performance metrics.
        </p>
      </div>

      {/* Stats grid */}
      <motion.div
        variants={stagger} initial="hidden" animate="show"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
      >
        {STATS.map((s) => (
          <motion.div key={s.title} variants={fadeUp}>
            <AdminStatsCard {...s} className="h-full" />
          </motion.div>
        ))}
      </motion.div>

      {/* Revenue chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      >
        <SectionCard
          title="Revenue & Orders (12 months)"
          action={
            <Link to={ROUTES.ADMIN_ANALYTICS} className="text-xs font-semibold text-primary hover:underline">
              Full analytics →
            </Link>
          }
        >
          <RevenueChart />
        </SectionCard>
      </motion.div>

      {/* Middle row */}
      <div className="grid gap-5 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
          className="lg:col-span-2"
        >
          <SectionCard title="Weekly Revenue">
            <WeeklySalesChart />
          </SectionCard>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}
        >
          <SectionCard title="Revenue by Category">
            <CategoryDistributionChart />
          </SectionCard>
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Recent orders */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36 }}
          className="lg:col-span-2"
        >
          <SectionCard
            title="Recent Orders"
            action={
              <Link to={ROUTES.ADMIN_ORDERS} className="text-xs font-semibold text-primary hover:underline">
                View all →
              </Link>
            }
          >
            <div className="divide-y divide-border">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="hidden h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/30 sm:block">
                    {order.items[0] && (
                      <img src={order.items[0].productImage} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground">{order.orderNumber}</p>
                    <p className="text-[11px] text-muted-foreground">{order.customer.displayName}</p>
                  </div>
                  <OrderStatusBadge status={order.status} size="sm" />
                  <p className="shrink-0 text-sm font-bold text-foreground">{formatCurrency(order.total)}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </motion.div>

        {/* Top products */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        >
          <SectionCard
            title="Top Products"
            action={
              <Link to={ROUTES.ADMIN_PRODUCTS} className="text-xs font-semibold text-primary hover:underline">
                View all →
              </Link>
            }
          >
            <TopProductsTable />
          </SectionCard>
        </motion.div>
      </div>

      {/* Activity + Traffic + Order status */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Activity feed */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44 }}
        >
          <SectionCard title="Recent Activity">
            <div className="space-y-3.5">
              {recentActivity.slice(0, 6).map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs ${
                    a.color === "success" ? "bg-success/10 text-success" :
                    a.color === "warning" ? "bg-warning/10 text-warning" :
                    a.color === "error"   ? "bg-destructive/10 text-destructive" :
                    "bg-primary/10 text-primary"
                  }`}>
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-foreground leading-snug">{a.message}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </motion.div>

        {/* Order status breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}
        >
          <SectionCard title="Orders by Status">
            <OrderStatusChart />
          </SectionCard>
        </motion.div>

        {/* Traffic sources */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}
        >
          <SectionCard title="Traffic Sources">
            <div className="space-y-3">
              {trafficSources.map((s) => (
                <div key={s.source}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{s.source}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold ${s.change >= 0 ? "text-success" : "text-destructive"}`}>
                        {s.change >= 0 ? "+" : ""}{s.change}%
                      </span>
                      <span className="text-xs font-semibold text-foreground">{s.percent}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${s.percent}%` }}
                      transition={{ duration: 0.6, delay: 0.5 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </motion.div>
      </div>
    </div>
  );
}
