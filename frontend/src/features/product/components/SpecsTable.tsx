import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductSpec } from "@/types";

interface SpecsTableProps {
  specs: ProductSpec[];
}

export default function SpecsTable({ specs }: SpecsTableProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    /* Open first 3 groups by default */
    const groups = [...new Set(specs.map((s) => s.group ?? "General"))];
    return new Set(groups.slice(0, 3));
  });

  const groups = specs.reduce<Record<string, ProductSpec[]>>((acc, spec) => {
    const g = spec.group ?? "General";
    if (!acc[g]) acc[g] = [];
    acc[g].push(spec);
    return acc;
  }, {});

  const toggleGroup = (group: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  if (specs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No specifications available for this product.</p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      {Object.entries(groups).map(([group, groupSpecs], groupIndex) => {
        const isOpen = expandedGroups.has(group);
        return (
          <div
            key={group}
            className={cn("border-b border-border last:border-b-0", groupIndex > 0 && "border-t")}
          >
            {/* Group header */}
            <button
              onClick={() => toggleGroup(group)}
              className="flex w-full items-center justify-between bg-secondary/40 px-5 py-3.5 text-left hover:bg-secondary/60 transition-colors"
              aria-expanded={isOpen}
            >
              <span className="text-xs font-bold uppercase tracking-widest text-foreground">
                {group}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            </button>

            {/* Spec rows */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-border">
                    {groupSpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="grid grid-cols-[160px_1fr] items-start gap-3 px-5 py-3 sm:grid-cols-[200px_1fr]"
                      >
                        <span className="text-sm text-muted-foreground">{spec.label}</span>
                        <span className="text-sm font-medium text-foreground">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
