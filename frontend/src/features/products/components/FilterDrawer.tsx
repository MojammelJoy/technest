import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductFilters from "./ProductFilters";
import type { ProductFilterState } from "@/hooks/useProductFilters";

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: ProductFilterState;
  activeCount: number;
  onCategoryChange: (id?: string) => void;
  onBrandToggle: (id: string) => void;
  onPriceChange: (min?: number, max?: number) => void;
  onRatingChange: (r?: number) => void;
  onBooleanToggle: (key: "inStock" | "isNew" | "isFeatured" | "isBestseller" | "isOnSale") => void;
  onReset: () => void;
}

export default function FilterDrawer({ open, onClose, ...filterProps }: FilterDrawerProps) {
  /* Prevent body scroll + close on Escape while the drawer is open */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-modal bg-background/60 backdrop-blur-sm lg:hidden"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 280 }}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="fixed right-0 top-0 z-modal flex h-full w-full max-w-xs flex-col bg-background shadow-modal lg:hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-foreground">Filters</h2>
                {filterProps.activeCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                    {filterProps.activeCount}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                aria-label="Close filters"
                className="rounded-xl p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Filter content */}
            <div className="flex-1 overflow-y-auto p-5">
              <ProductFilters
                {...filterProps}
                className="border-0 bg-transparent p-0 shadow-none"
              />
            </div>

            {/* Footer */}
            <div className="border-t border-border p-4">
              <Button onClick={onClose} className="w-full">
                Show Results
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
