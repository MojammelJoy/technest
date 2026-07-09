import { motion } from "framer-motion";
import {
  ResponsiveContainer, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";
import {
  monthlySalesData, topCategories,
  trafficSources, dashboardStats,
} from "@/data";
import { formatCurrency, formatCompactNumber } from "@/lib/utils";
import { useSEO } from "@/hooks/useSEO";
import CategoryDistributionChart from "@/features/admin/components/CategoryDistributionChart";
import TopProductsTable from "@/features/admin/components/TopProductsTable";

const MONTHS = ["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
      <div className="mb-4">
        <h3 className="font-bold text-foreground">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

const tooltipStyle = {
  contentStyle: {
    background: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: "12px",
    fontSize: 12,
  },
};

export default function AdminAnalyticsPage() {
  useSEO({ title: "Analytics", noIndex: true });
  const chartData = monthlySalesData.map((d) => ({
    month: MONTHS[parseInt(d.date.slice(5))] ?? d.date,
    revenue: d.revenue,
    orders:  d.orders,
  }));
  const totalCategoryRevenue = topCategories.reduce((s, c) => s + c.revenue, 0);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Comprehensive performance data — last 12 months.
        </p>
      </div>

      {/* KPI summary strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Revenue",    value: formatCurrency(dashboardStats.totalRevenue) },
          { label: "Avg. Order Value", value: formatCurrency(dashboardStats.avgOrderValue) },
          { label: "Conversion Rate",  value: `${dashboardStats.conversionRate}%` },
          { label: "Total Customers",  value: dashboardStats.totalCustomers.toLocaleString() },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4 shadow-card text-center">
            <p className="text-xl font-black text-foreground">{value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Revenue trend */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <ChartCard title="Revenue Trend" subtitle="Monthly revenue over the last 12 months">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="hsl(239 84% 67%)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="hsl(239 84% 67%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={50} />
              <Tooltip {...tooltipStyle} formatter={(v) => [formatCurrency(v as number), "Revenue"]} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(239 84% 67%)" strokeWidth={2.5} fill="url(#areaGrad)" dot={false} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </motion.div>

      {/* Orders trend */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <ChartCard title="Orders Trend" subtitle="Monthly order volume">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={36} />
              <Tooltip {...tooltipStyle} formatter={(v) => [v, "Orders"]} />
              <Line type="monotone" dataKey="orders" stroke="hsl(142 71% 45%)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </motion.div>

      {/* Category + Top products */}
      <div className="grid gap-5 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ChartCard title="Revenue by Category">
            <CategoryDistributionChart />
          </ChartCard>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
          <ChartCard title="Top Products by Revenue">
            <TopProductsTable />
          </ChartCard>
        </motion.div>
      </div>

      {/* Category table */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
        <ChartCard title="Category Performance">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs">
                  <th className="pb-3 text-left font-bold uppercase tracking-wider text-muted-foreground">Category</th>
                  <th className="pb-3 text-right font-bold uppercase tracking-wider text-muted-foreground">Units Sold</th>
                  <th className="pb-3 text-right font-bold uppercase tracking-wider text-muted-foreground">Revenue</th>
                  <th className="pb-3 text-right font-bold uppercase tracking-wider text-muted-foreground">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topCategories.map((cat) => {
                  const share = ((cat.revenue / totalCategoryRevenue) * 100).toFixed(1);
                  return (
                    <tr key={cat.categoryId}>
                      <td className="py-3 text-foreground font-medium">{cat.categoryName}</td>
                      <td className="py-3 text-right text-muted-foreground">{formatCompactNumber(cat.totalSold)}</td>
                      <td className="py-3 text-right font-bold text-foreground">{formatCurrency(cat.revenue)}</td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-border">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground">{share}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </motion.div>

      {/* Traffic sources */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}>
        <ChartCard title="Traffic Sources">
          <div className="space-y-4">
            {trafficSources.map((src) => (
              <div key={src.source} className="flex items-center gap-4">
                <p className="w-36 shrink-0 text-sm font-medium text-foreground">{src.source}</p>
                <div className="flex-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${src.percent}%` }}
                      transition={{ duration: 0.8, delay: 0.4 }}
                    />
                  </div>
                </div>
                <p className="w-16 shrink-0 text-right text-sm font-bold text-foreground">{src.percent}%</p>
                <p className={`w-16 shrink-0 text-right text-xs font-semibold ${src.change >= 0 ? "text-success" : "text-destructive"}`}>
                  {src.change >= 0 ? "+" : ""}{src.change}%
                </p>
              </div>
            ))}
          </div>
        </ChartCard>
      </motion.div>
    </div>
  );
}
