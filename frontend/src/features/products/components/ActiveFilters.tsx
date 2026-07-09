import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Chip {
  key: string;
  label: string;
  onRemove: () => void;
}

interface ActiveFiltersProps {
  chips: Chip[];
  onClearAll: () => void;
  className?: string;
}

export default function ActiveFilters({ chips, onClearAll, className }: ActiveFiltersProps) {
  if (chips.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-xs font-semibold text-muted-foreground">Active:</span>
      <AnimatePresence initial={false}>
        {chips.map((chip) => (
          <motion.button
            key={chip.key}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15 }}
            onClick={chip.onRemove}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 py-1 pl-2.5 pr-1.5 text-xs font-medium text-primary hover:border-primary/60 hover:bg-primary/20 transition-colors"
          >
            {chip.label}
            <X className="h-3 w-3 opacity-70" />
          </motion.button>
        ))}
      </AnimatePresence>

      {chips.length > 1 && (
        <button
          onClick={onClearAll}
          className="text-xs font-medium text-muted-foreground underline underline-offset-2 hover:text-destructive transition-colors"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
