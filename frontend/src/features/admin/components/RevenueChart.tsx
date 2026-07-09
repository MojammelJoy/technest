import {
  ResponsiveContainer, ComposedChart, Area, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { monthlySalesData } from "@/data";
import { formatCurrency } from "@/lib/utils";

const data = monthlySalesData.map((d) => ({
  month: d.date.slice(5), // "MM"
  revenue: d.revenue,
  orders:  d.orders,
}));

/* Map month numbers to short labels */
const MONTHS = ["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function RevenueChart() {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="hsl(239 84% 67%)" stopOpacity={0.18} />
            <stop offset="95%" stopColor="hsl(239 84% 67%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="month"
          tickFormatter={(v) => MONTHS[parseInt(v)] ?? v}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false} tickLine={false}
        />
        <YAxis
          yAxisId="rev"
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false} tickLine={false} width={48}
        />
        <YAxis
          yAxisId="ord"
          orientation="right"
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false} tickLine={false} width={36}
        />
        <Tooltip
          contentStyle={{
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "12px",
            fontSize: 12,
          }}
          formatter={(value, name) =>
            name === "revenue"
              ? [formatCurrency(value as number), "Revenue"]
              : [value, "Orders"]
          }
          labelFormatter={(l) => MONTHS[parseInt(l)] ?? l}
        />
        <Legend
          wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
          formatter={(v) => v === "revenue" ? "Revenue" : "Orders"}
        />
        <Area
          yAxisId="rev" type="monotone" dataKey="revenue"
          stroke="hsl(239 84% 67%)" strokeWidth={2}
          fill="url(#revGrad)" dot={false} activeDot={{ r: 4 }}
        />
        <Bar
          yAxisId="ord" dataKey="orders"
          fill="hsl(239 84% 67% / 0.25)" radius={[4,4,0,0]}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
