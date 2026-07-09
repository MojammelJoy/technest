import {
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";
import { weeklySalesData } from "@/data";
import { formatCurrency } from "@/lib/utils";

export default function WeeklySalesChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={weeklySalesData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false} tickLine={false}
        />
        <YAxis
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          axisLine={false} tickLine={false} width={44}
        />
        <Tooltip
          contentStyle={{
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "12px",
            fontSize: 12,
          }}
          formatter={(v) => [formatCurrency(v as number), "Revenue"]}
        />
        <Bar dataKey="revenue" fill="hsl(239 84% 67%)" radius={[6,6,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
