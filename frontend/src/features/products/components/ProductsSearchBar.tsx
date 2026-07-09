import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { useProductSearch } from "@/hooks/useProducts";
import { useClickOutside } from "@/hooks/useClickOutside";
import type { ProductSummary } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface ProductsSearchBarProps {
  value: string;
  onChange: (q: string) => void;
  className?: string;
}

export default function ProductsSearchBar({ value, onChange, className }: ProductsSearchBarProps) {
  const [localValue, setLocalValue] = useState(value);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const debouncedQuery = useDebounce(localValue, 300);

  /* Sync prop → local */
  useEffect(() => { setLocalValue(value); }, [value]);

  /* Push debounced value up */
  useEffect(() => {
    if (debouncedQuery !== value) onChange(debouncedQuery);
  }, [debouncedQuery, onChange, value]);

  /* Search suggestions */
  const { data: suggestions = [] } = useProductSearch(debouncedQuery);

  useClickOutside(containerRef, () => setOpen(false));

  const handleClear = useCallback(() => {
    setLocalValue("");
    onChange("");
    inputRef.current?.focus();
  }, [onChange]);

  const handleSelect = useCallback((product: ProductSummary) => {
    setLocalValue(product.name);
    onChange(product.name);
    setOpen(false);
  }, [onChange]);

  const showSuggestions = open && debouncedQuery.length > 1 && suggestions.length > 0;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div
        className={cn(
          "flex items-center gap-2 overflow-hidden rounded-2xl border bg-background transition-all duration-200",
          open && localValue
            ? "border-primary/50 ring-2 ring-primary/20"
            : "border-input hover:border-muted-foreground/40"
        )}
      >
        <Search className="ml-3.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          value={localValue}
          placeholder="Search products, brands, categories…"
          onChange={(e) => { setLocalValue(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") { onChange(localValue); setOpen(false); }
            if (e.key === "Escape") { setOpen(false); inputRef.current?.blur(); }
          }}
          className="flex-1 bg-transparent py-2.5 pr-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
          autoComplete="off"
          spellCheck={false}
          aria-label="Search products"
          aria-expanded={showSuggestions}
          aria-autocomplete="list"
        />
        <AnimatePresence>
          {localValue && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={handleClear}
              aria-label="Clear search"
              className="mr-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            >
              <X className="h-3 w-3" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            role="listbox"
            className="absolute left-0 right-0 top-full z-modal mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-modal"
          >
            <div className="p-1.5">
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Suggestions
              </p>
              {suggestions.slice(0, 6).map((product) => (
                <button
                  key={product.id}
                  role="option"
                  onClick={() => handleSelect(product)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-accent"
                >
                  <img
                    src={product.thumbnailUrl}
                    alt=""
                    className="h-9 w-9 rounded-lg border border-border bg-muted object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-foreground">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.brand.name} · {product.category.name}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(product.price)}
                    </p>
                    {product.discountPercent && (
                      <p className="text-[10px] font-bold text-destructive">
                        -{product.discountPercent}%
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
            <div className="border-t border-border p-2">
              <button
                onClick={() => { onChange(localValue); setOpen(false); }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
              >
                <span>See all results for "{localValue}"</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
