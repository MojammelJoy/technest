import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.FC<{ className?: string }>;
  trend?: { value: number; label: string };
  color?: "primary" | "success" | "warning" | "info";
  className?: string;
  onClick?: () => void;
}

const colorMap = {
  primary: {
    bg:   "bg-primary/10",
    icon: "text-primary",
    val:  "text-foreground",
  },
  success: {
    bg:   "bg-success/10",
    icon: "text-success",
    val:  "text-foreground",
  },
  warning: {
    bg:   "bg-warning/10",
    icon: "text-warning",
    val:  "text-foreground",
  },
  info: {
    bg:   "bg-blue-500/10",
    icon: "text-blue-500",
    val:  "text-foreground",
  },
};

export default function StatCard({
  label, value, icon: Icon, trend, color = "primary", className, onClick,
}: StatCardProps) {
  const colors = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={onClick ? { y: -2 } : {}}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      onClick={onClick}
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-card",
        onClick && "cursor-pointer hover:border-primary/30 hover:shadow-elevated transition-all duration-200",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", colors.bg)}>
          <Icon className={cn("h-4.5 w-4.5", colors.icon)} />
        </div>
      </div>

      <div>
        <p className={cn("text-2xl font-black", colors.val)}>{value}</p>
        {trend && (
          <p className={cn(
            "mt-1 text-xs font-semibold",
            trend.value >= 0 ? "text-success" : "text-destructive"
          )}>
            {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}% {trend.label}
          </p>
        )}
      </div>
    </motion.div>
  );
}
