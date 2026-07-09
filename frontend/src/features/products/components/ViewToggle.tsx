import { LayoutGrid, LayoutList } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LayoutMode } from "@/hooks/useProductFilters";

interface ViewToggleProps {
  value: LayoutMode;
  onChange: (v: LayoutMode) => void;
  className?: string;
}

export default function ViewToggle({ value, onChange, className }: ViewToggleProps) {
  return (
    <div className={cn("flex rounded-xl border border-border p-0.5", className)}>
      {(["grid", "list"] as LayoutMode[]).map((mode) => {
        const Icon = mode === "grid" ? LayoutGrid : LayoutList;
        return (
          <button
            key={mode}
            onClick={() => onChange(mode)}
            aria-label={`${mode === "grid" ? "Grid" : "List"} view`}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-150",
              value === mode
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
