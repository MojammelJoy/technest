import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { SearchFilters, ProductSortBy } from "@/types";
import { PAGINATION } from "@/constants";
import { getCategoryById, getBrandById } from "@/data";

export type LayoutMode = "grid" | "list";

export interface ProductFilterState extends SearchFilters {
  layout: LayoutMode;
}

const DEFAULTS: ProductFilterState = {
  query:      undefined,
  categoryId: undefined,
  brandIds:   [],
  minPrice:   undefined,
  maxPrice:   undefined,
  rating:     undefined,
  inStock:    undefined,
  isNew:      undefined,
  isFeatured: undefined,
  isBestseller: undefined,
  isOnSale:   undefined,
  sortBy:     "relevance" as ProductSortBy,
  sortOrder:  "desc",
  page:       1,
  limit:      PAGINATION.DEFAULT_LIMIT,
  layout:     "grid",
};

function parseParam<T>(value: string | null, fallback: T, parser: (v: string) => T): T {
  if (!value) return fallback;
  try { return parser(value); } catch { return fallback; }
}

export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  /* ── Read current state from URL ── */
  const filters = useMemo<ProductFilterState>(() => ({
    query:       searchParams.get("q")        ?? undefined,
    categoryId:  searchParams.get("category") ?? undefined,
    brandIds:    searchParams.getAll("brand"),
    minPrice:    parseParam(searchParams.get("minPrice"), undefined, Number),
    maxPrice:    parseParam(searchParams.get("maxPrice"), undefined, Number),
    rating:      parseParam(searchParams.get("rating"),   undefined, Number),
    inStock:     searchParams.get("inStock")     === "true" ? true : undefined,
    isNew:       searchParams.get("new")         === "true" ? true : undefined,
    isFeatured:  searchParams.get("featured")    === "true" ? true : undefined,
    isBestseller: searchParams.get("bestseller") === "true" ? true : undefined,
    isOnSale:    searchParams.get("onSale")      === "true" ? true : undefined,
    sortBy:      (searchParams.get("sort") as ProductSortBy) ?? DEFAULTS.sortBy,
    page:        parseParam(searchParams.get("page"),  1,  Number),
    limit:       parseParam(searchParams.get("limit"), PAGINATION.DEFAULT_LIMIT, Number),
    layout:      (searchParams.get("view") as LayoutMode) ?? DEFAULTS.layout,
  }), [searchParams]);

  /* ── Compute active filter count (excluding sort/page/layout/query) ── */
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.categoryId)  count++;
    if (filters.brandIds && filters.brandIds.length > 0) count += filters.brandIds.length;
    if (filters.minPrice !== undefined) count++;
    if (filters.maxPrice !== undefined) count++;
    if (filters.rating !== undefined) count++;
    if (filters.inStock)    count++;
    if (filters.isNew)      count++;
    if (filters.isFeatured) count++;
    if (filters.isBestseller) count++;
    if (filters.isOnSale)   count++;
    return count;
  }, [filters]);

  /* ── Update helpers ── */
  const updateFilters = useCallback(
    (updates: Partial<ProductFilterState>, resetPage = true) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);

        if (resetPage) next.delete("page");

        Object.entries(updates).forEach(([key, value]) => {
          if (key === "brandIds") {
            next.delete("brand");
            (value as string[]).forEach((b) => next.append("brand", b));
            return;
          }

          const paramKey = key === "query" ? "q"
            : key === "categoryId" ? "category"
            : key === "sortBy" ? "sort"
            : key === "layout" ? "view"
            : key === "inStock" ? "inStock"
            : key === "isNew" ? "new"
            : key === "isFeatured" ? "featured"
            : key === "isBestseller" ? "bestseller"
            : key === "isOnSale" ? "onSale"
            : key;

          if (value === undefined || value === null || value === "" || value === false) {
            next.delete(paramKey);
          } else {
            next.set(paramKey, String(value));
          }
        });

        return next;
      });
    },
    [setSearchParams]
  );

  const setQuery      = useCallback((q: string)      => updateFilters({ query: q || undefined, page: 1 }), [updateFilters]);
  const setCategory   = useCallback((id?: string)    => updateFilters({ categoryId: id, page: 1 }), [updateFilters]);
  const setSortBy     = useCallback((s: ProductSortBy) => updateFilters({ sortBy: s, page: 1 }), [updateFilters]);
  const setPage       = useCallback((p: number)      => updateFilters({ page: p }, false), [updateFilters]);
  const setLimit      = useCallback((l: number)      => updateFilters({ limit: l, page: 1 }), [updateFilters]);
  const setLayout     = useCallback((l: LayoutMode)  => updateFilters({ layout: l }, false), [updateFilters]);

  const toggleBrand = useCallback((brandId: string) => {
    const current = filters.brandIds ?? [];
    const next = current.includes(brandId)
      ? current.filter((b) => b !== brandId)
      : [...current, brandId];
    updateFilters({ brandIds: next });
  }, [filters.brandIds, updateFilters]);

  const setPriceRange = useCallback((min?: number, max?: number) =>
    updateFilters({ minPrice: min, maxPrice: max }), [updateFilters]);

  const setRating = useCallback((r?: number) =>
    updateFilters({ rating: r }), [updateFilters]);

  const toggleBoolean = useCallback(
    (key: "inStock" | "isNew" | "isFeatured" | "isBestseller" | "isOnSale") => {
      updateFilters({ [key]: filters[key] ? undefined : true });
    },
    [filters, updateFilters]
  );

  const resetFilters = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams();
      // Keep layout and limit
      const view = prev.get("view");
      const limit = prev.get("limit");
      if (view) next.set("view", view);
      if (limit) next.set("limit", limit);
      return next;
    });
  }, [setSearchParams]);

  /* ── Active filter chips for display ── */
  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];

    if (filters.query) {
      chips.push({ key: "q", label: `Search: "${filters.query}"`, onRemove: () => setQuery("") });
    }
    if (filters.categoryId) {
      const categoryName = getCategoryById(filters.categoryId)?.name ?? "Category";
      chips.push({ key: "cat", label: categoryName, onRemove: () => setCategory(undefined) });
    }
    (filters.brandIds ?? []).forEach((b) => {
      const brandName = getBrandById(b)?.name ?? b;
      chips.push({ key: `brand-${b}`, label: brandName, onRemove: () => toggleBrand(b) });
    });
    if (filters.minPrice !== undefined) {
      chips.push({ key: "minPrice", label: `Min $${filters.minPrice}`, onRemove: () => setPriceRange(undefined, filters.maxPrice) });
    }
    if (filters.maxPrice !== undefined) {
      chips.push({ key: "maxPrice", label: `Max $${filters.maxPrice}`, onRemove: () => setPriceRange(filters.minPrice, undefined) });
    }
    if (filters.rating) {
      chips.push({ key: "rating", label: `${filters.rating}★ & up`, onRemove: () => setRating(undefined) });
    }
    if (filters.inStock)    chips.push({ key: "inStock",     label: "In Stock",    onRemove: () => toggleBoolean("inStock") });
    if (filters.isNew)      chips.push({ key: "isNew",       label: "New Arrivals", onRemove: () => toggleBoolean("isNew") });
    if (filters.isFeatured) chips.push({ key: "isFeatured",  label: "Featured",    onRemove: () => toggleBoolean("isFeatured") });
    if (filters.isBestseller) chips.push({ key: "isBest",    label: "Best Sellers", onRemove: () => toggleBoolean("isBestseller") });
    if (filters.isOnSale)   chips.push({ key: "onSale",      label: "On Sale",     onRemove: () => toggleBoolean("isOnSale") });

    return chips;
  }, [filters, setQuery, setCategory, toggleBrand, setPriceRange, setRating, toggleBoolean]);

  return {
    filters,
    activeFilterCount,
    activeFilterChips,
    updateFilters,
    setQuery,
    setCategory,
    toggleBrand,
    setPriceRange,
    setRating,
    toggleBoolean,
    setSortBy,
    setPage,
    setLimit,
    setLayout,
    resetFilters,
  };
}
