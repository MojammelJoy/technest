import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminStatsCardProps {
  title: string;
  value: string;
  change?: number;
  changePeriod?: string;
  icon: React.FC<{ className?: string }>;
  color?: "primary" | "success" | "warning" | "info" | "error";
  className?: string;
}

const colorMap = {
  primary: { bg: "bg-primary/10",   icon: "text-primary",   ring: "ring-primary/20" },
  success: { bg: "bg-success/10",   icon: "text-success",   ring: "ring-success/20" },
  warning: { bg: "bg-warning/10",   icon: "text-warning",   ring: "ring-warning/20" },
  info:    { bg: "bg-blue-500/10",  icon: "text-blue-500",  ring: "ring-blue-500/20" },
  error:   { bg: "bg-destructive/10", icon: "text-destructive", ring: "ring-destructive/20" },
};

export default function AdminStatsCard({
  title, value, change, changePeriod = "vs last month",
  icon: Icon, color = "primary", className,
}: AdminStatsCardProps) {
  const c = colorMap[color];
  const positive = (change ?? 0) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", c.bg)}>
          <Icon className={cn("h-5 w-5", c.icon)} />
        </div>
      </div>

      <div>
        <p className="text-2xl font-black text-foreground">{value}</p>
        {change !== undefined && (
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className={cn(
              "flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold",
              positive
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive"
            )}>
              {positive
                ? <TrendingUp className="h-3 w-3" />
                : <TrendingDown className="h-3 w-3" />}
              {Math.abs(change).toFixed(1)}%
            </span>
            <span className="text-[11px] text-muted-foreground">{changePeriod}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
