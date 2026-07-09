import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, X, SlidersHorizontal } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import StarRating from "@/components/shared/StarRating";
import { formatCurrency, cn } from "@/lib/utils";
import { useCategories, useBrands } from "@/hooks/useProducts";
import type { ProductFilterState } from "@/hooks/useProductFilters";

interface ProductFiltersProps {
  filters: ProductFilterState;
  activeCount: number;
  onCategoryChange: (id?: string) => void;
  onBrandToggle: (id: string) => void;
  onPriceChange: (min?: number, max?: number) => void;
  onRatingChange: (r?: number) => void;
  onBooleanToggle: (key: "inStock" | "isNew" | "isFeatured" | "isBestseller" | "isOnSale") => void;
  onReset: () => void;
  className?: string;
}

interface FilterGroupProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  badge?: number;
}

function FilterGroup({ title, children, defaultOpen = true, badge }: FilterGroupProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border pb-5 last:border-b-0 last:pb-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-1 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{title}</span>
          {badge !== undefined && badge > 0 && (
            <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
              {badge}
            </span>
          )}
        </div>
        <ChevronDown
          className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MAX_PRICE = 5000;

export default function ProductFilters({
  filters,
  activeCount,
  onCategoryChange,
  onBrandToggle,
  onPriceChange,
  onRatingChange,
  onBooleanToggle,
  onReset,
  className,
}: ProductFiltersProps) {
  const { data: categories = [] } = useCategories();
  const { data: brands = [] }     = useBrands();

  const [priceRange, setPriceRange] = useState<[number, number]>([
    filters.minPrice ?? 0,
    filters.maxPrice ?? MAX_PRICE,
  ]);

  const handlePriceCommit = useCallback(
    (vals: number[]) => {
      const [min, max] = vals as [number, number];
      setPriceRange([min, max]);
      onPriceChange(min > 0 ? min : undefined, max < MAX_PRICE ? max : undefined);
    },
    [onPriceChange]
  );

  return (
    <aside className={cn("flex flex-col gap-5 rounded-2xl border border-border bg-card p-5", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <span className="font-semibold text-foreground">Filters</span>
          {activeCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors"
          >
            <X className="h-3 w-3" /> Clear all
          </button>
        )}
      </div>

      {/* ── Category ── */}
      <FilterGroup title="Category" badge={filters.categoryId ? 1 : 0}>
        <div className="space-y-1.5">
          <button
            onClick={() => onCategoryChange(undefined)}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-all",
              !filters.categoryId
                ? "bg-primary/10 font-semibold text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id === filters.categoryId ? undefined : cat.id)}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm transition-all",
                cat.id === filters.categoryId
                  ? "bg-primary/10 font-semibold text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <span className="truncate">{cat.name}</span>
              <span className="shrink-0 text-xs">{cat.productCount}</span>
            </button>
          ))}
        </div>
      </FilterGroup>

      {/* ── Price Range ── */}
      <FilterGroup title="Price Range" badge={(filters.minPrice || filters.maxPrice) ? 1 : 0}>
        <div className="space-y-4">
          <Slider
            min={0}
            max={MAX_PRICE}
            step={25}
            value={priceRange}
            onValueChange={(v) => setPriceRange(v as [number, number])}
            onValueCommit={handlePriceCommit}
          />
          <div className="flex items-center gap-2">
            <div className="flex h-9 flex-1 items-center rounded-xl border border-border bg-secondary/50 px-3 text-sm font-semibold text-foreground">
              {formatCurrency(priceRange[0])}
            </div>
            <span className="text-muted-foreground">–</span>
            <div className="flex h-9 flex-1 items-center rounded-xl border border-border bg-secondary/50 px-3 text-sm font-semibold text-foreground">
              {priceRange[1] >= MAX_PRICE ? `$${MAX_PRICE}+` : formatCurrency(priceRange[1])}
            </div>
          </div>
        </div>
      </FilterGroup>

      {/* ── Brands ── */}
      <FilterGroup title="Brand" badge={(filters.brandIds ?? []).length}>
        <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
          {brands.map((brand) => {
            const checked = (filters.brandIds ?? []).includes(brand.id);
            return (
              <label
                key={brand.id}
                className="flex cursor-pointer items-center justify-between gap-2.5 rounded-lg px-1 py-1.5 hover:bg-accent/60 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Checkbox
                    id={`brand-${brand.id}`}
                    checked={checked}
                    onCheckedChange={() => onBrandToggle(brand.id)}
                  />
                  <Label htmlFor={`brand-${brand.id}`} className="cursor-pointer text-sm font-normal">
                    {brand.name}
                  </Label>
                </div>
                <span className="text-xs text-muted-foreground">{brand.productCount}</span>
              </label>
            );
          })}
        </div>
      </FilterGroup>

      {/* ── Customer Rating ── */}
      <FilterGroup title="Rating" badge={filters.rating ? 1 : 0}>
        <div className="space-y-1">
          {[4, 3, 2].map((star) => (
            <button
              key={star}
              onClick={() => onRatingChange(filters.rating === star ? undefined : star)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm transition-all",
                filters.rating === star
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-foreground hover:bg-accent"
              )}
            >
              <StarRating rating={star} size="sm" />
              <span className="text-xs">{star}+ stars</span>
            </button>
          ))}
        </div>
      </FilterGroup>

      {/* ── Availability & More ── */}
      <FilterGroup
        title="Availability & Tags"
        badge={[filters.inStock, filters.isNew, filters.isFeatured, filters.isBestseller, filters.isOnSale].filter(Boolean).length}
        defaultOpen={false}
      >
        <div className="space-y-1.5">
          {([
            { key: "inStock",      label: "In Stock" },
            { key: "isOnSale",     label: "On Sale" },
            { key: "isNew",        label: "New Arrivals" },
            { key: "isFeatured",   label: "Featured" },
            { key: "isBestseller", label: "Best Sellers" },
          ] as { key: "inStock" | "isNew" | "isFeatured" | "isBestseller" | "isOnSale"; label: string }[]).map((opt) => (
            <label
              key={opt.key}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 hover:bg-accent/60 transition-colors"
            >
              <Checkbox
                id={opt.key}
                checked={!!filters[opt.key]}
                onCheckedChange={() => onBooleanToggle(opt.key)}
              />
              <Label htmlFor={opt.key} className="cursor-pointer text-sm font-normal">
                {opt.label}
              </Label>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* Reset (mobile) */}
      {activeCount > 0 && (
        <Button variant="outline" size="sm" onClick={onReset} className="gap-1.5">
          <X className="h-3.5 w-3.5" /> Clear All Filters ({activeCount})
        </Button>
      )}
    </aside>
  );
}
