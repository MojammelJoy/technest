import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
} from "recharts";
import { revenueByCategory } from "@/data";
import { formatCurrency } from "@/lib/utils";

export default function CategoryDistributionChart() {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={revenueByCategory}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          dataKey="revenue"
          nameKey="category"
        >
          {revenueByCategory.map((entry) => (
            <Cell key={entry.category} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "12px",
            fontSize: 12,
          }}
          formatter={(v) => [formatCurrency(v as number), "Revenue"]}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11 }}
          formatter={(v) => (
            <span className="text-muted-foreground">{v}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
