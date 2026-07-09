import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import SortControl from "./SortControl";
import ViewToggle from "./ViewToggle";
import type { LayoutMode } from "@/hooks/useProductFilters";
import type { ProductSortBy } from "@/types";

interface ProductsHeaderProps {
  total: number;
  page: number;
  limit: number;
  sortBy: ProductSortBy;
  layout: LayoutMode;
  isLoading: boolean;
  onSortChange: (sort: ProductSortBy) => void;
  onLayoutChange: (layout: LayoutMode) => void;
  onOpenFilters: () => void;
}

export default function ProductsHeader({
  total,
  page,
  limit,
  sortBy,
  layout,
  isLoading,
  onSortChange,
  onLayoutChange,
  onOpenFilters,
}: ProductsHeaderProps) {
  const start = (page - 1) * limit + 1;
  const end   = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Count */}
      <div className="flex items-center gap-3">
        {/* Mobile filter button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenFilters}
          className="gap-1.5 lg:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
        </Button>

        <p className="text-sm text-muted-foreground">
          {isLoading ? (
            <span className="skeleton inline-block h-4 w-32 rounded" />
          ) : total === 0 ? (
            "No products found"
          ) : (
            <>
              <span className="font-semibold text-foreground">
                {start}–{end}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {total.toLocaleString()}
              </span>{" "}
              products
            </>
          )}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <SortControl value={sortBy} onChange={onSortChange} />
        <ViewToggle value={layout} onChange={onLayoutChange} />
      </div>
    </div>
  );
}
