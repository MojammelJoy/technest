import { useState, useCallback, useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Breadcrumb from "@/components/shared/Breadcrumb";
import Pagination from "@/components/shared/Pagination";
import ProductCard from "@/components/shared/ProductCard";
import { ProductGridSkeleton, ProductListSkeleton } from "@/components/shared/Skeleton";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import { useProducts } from "@/hooks/useProducts";
import { useProductFilters } from "@/hooks/useProductFilters";
import ProductFilters from "@/features/products/components/ProductFilters";
import FilterDrawer from "@/features/products/components/FilterDrawer";
import ActiveFilters from "@/features/products/components/ActiveFilters";
import ProductsHeader from "@/features/products/components/ProductsHeader";
import ProductsSearchBar from "@/features/products/components/ProductsSearchBar";
import ProductQuickView from "@/features/products/components/ProductQuickView";
import { getProductBySlug, getCategoryBySlug, getBrandBySlug } from "@/data";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import type { ProductSummary, Product } from "@/types";

export default function ProductsPage() {
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  /* ── /categories/:slug and /brands/:slug both render this page ── */
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const location = useLocation();

  const {
    filters,
    activeFilterCount,
    activeFilterChips,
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
  } = useProductFilters();

  /* Resolve the route slug (category or brand) into the equivalent filter */
  useEffect(() => {
    if (!routeSlug) return;
    if (location.pathname.startsWith("/categories/")) {
      const category = getCategoryBySlug(routeSlug);
      if (category) setCategory(category.id);
    } else if (location.pathname.startsWith("/brands/")) {
      const brand = getBrandBySlug(routeSlug);
      if (brand) toggleBrand(brand.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeSlug, location.pathname]);

  const routeCategory = routeSlug && location.pathname.startsWith("/categories/")
    ? getCategoryBySlug(routeSlug)
    : undefined;
  const routeBrand = routeSlug && location.pathname.startsWith("/brands/")
    ? getBrandBySlug(routeSlug)
    : undefined;

  useSEO({
    title: routeCategory?.name ?? routeBrand?.name ?? (filters.query ? `Search: ${filters.query}` : "Shop All Products"),
    description: routeCategory?.description ?? "Browse TechNest's full catalog of smartphones, laptops, audio, gaming, and more.",
  });

  /* ── Data fetching ── */
  const { data, isLoading, error, refetch } = useProducts(filters);

  const products = data?.data ?? [];
  const meta     = data?.meta;

  /* ── Quick view: fetch full product from cache ── */
  const handleQuickView = useCallback((product: ProductSummary) => {
    const full = getProductBySlug(product.slug);
    if (full) setQuickViewProduct(full as unknown as Product);
  }, []);

  const hasResults = products.length > 0;
  const hasFilters = activeFilterCount > 0 || !!filters.query;

  return (
    <div className="min-h-screen bg-background">
      {/* ── Page header ── */}
      <div className="border-b border-border bg-secondary/20">
        <div className="container mx-auto px-4 py-5 sm:px-6">
          <Breadcrumb items={[{ label: "Products" }]} className="mb-3" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {routeCategory?.name ?? routeBrand?.name ?? "All Products"}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {routeCategory?.description ??
                  (routeBrand ? `Shop the latest ${routeBrand.name} electronics.` :
                  "Discover the latest and greatest in consumer electronics.")}
              </p>
            </div>
            {/* Search bar */}
            <div className="w-full sm:max-w-sm">
              <ProductsSearchBar
                value={filters.query ?? ""}
                onChange={setQuery}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Main layout ── */}
      <div className="container mx-auto px-4 py-6 sm:px-6">
        <div className="flex gap-6">

          {/* ── Sidebar (desktop) ── */}
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="sticky top-20">
              <ProductFilters
                filters={filters}
                activeCount={activeFilterCount}
                onCategoryChange={setCategory}
                onBrandToggle={toggleBrand}
                onPriceChange={setPriceRange}
                onRatingChange={setRating}
                onBooleanToggle={toggleBoolean}
                onReset={resetFilters}
              />
            </div>
          </aside>

          {/* ── Content area ── */}
          <div className="min-w-0 flex-1 space-y-4">
            {/* Toolbar */}
            <ProductsHeader
              total={meta?.total ?? 0}
              page={filters.page ?? 1}
              limit={filters.limit ?? 12}
              sortBy={filters.sortBy ?? "relevance"}
              layout={filters.layout}
              isLoading={isLoading}
              onSortChange={setSortBy}
              onLayoutChange={setLayout}
              onOpenFilters={() => setFilterDrawerOpen(true)}
            />

            {/* Active filter chips */}
            <ActiveFilters
              chips={activeFilterChips}
              onClearAll={resetFilters}
            />

            {/* ── Loading state ── */}
            {isLoading && (
              filters.layout === "grid"
                ? <ProductGridSkeleton count={filters.limit ?? 12} className="mt-2" />
                : <ProductListSkeleton count={6} className="mt-2" />
            )}

            {/* ── Error state ── */}
            {!isLoading && error && (
              <ErrorState
                type="generic"
                onRetry={() => refetch()}
                className="mt-4 min-h-[300px]"
              />
            )}

            {/* ── Empty state ── */}
            {!isLoading && !error && !hasResults && (
              <EmptyState
                preset={filters.query ? "search" : "products"}
                title={filters.query ? `No results for "${filters.query}"` : "No products found"}
                description={
                  filters.query
                    ? "Try a different search term or browse our categories to find what you're looking for."
                    : hasFilters
                    ? "No products match your current filters. Try removing some filters to see more results."
                    : "We couldn't find any products right now. Please try again later."
                }
                actions={[
                  ...(filters.query || hasFilters
                    ? [{ label: hasFilters && !filters.query ? "Clear all filters" : "Clear search", onClick: resetFilters }]
                    : []),
                  { label: "Browse Categories", href: ROUTES.CATEGORIES, variant: "outline" as const },
                ]}
              >
                {filters.query && (
                  <div className="mt-8">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Try searching for
                    </p>
                    <div className="mt-2 flex flex-wrap justify-center gap-2">
                      {["iPhone", "MacBook", "Sony Headphones", "Gaming Laptop", "4K Monitor"].map((s) => (
                        <Link
                          key={s}
                          to={`${ROUTES.PRODUCTS}?q=${encodeURIComponent(s)}`}
                          className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-all hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
                        >
                          {s}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </EmptyState>
            )}

            {/* ── Product grid ── */}
            {!isLoading && !error && hasResults && filters.layout === "grid" && (
              <motion.div
                layout
                className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {products.map((product, i) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: Math.min(i * 0.04, 0.3), type: "spring", stiffness: 260, damping: 24 }}
                    >
                      <ProductCard
                        product={product}
                        onQuickView={handleQuickView}
                        className="h-full"
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

            {/* ── Product list ── */}
            {!isLoading && !error && hasResults && filters.layout === "list" && (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      layout="list"
                      onQuickView={handleQuickView}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* ── Pagination ── */}
            {!isLoading && !error && hasResults && meta && (
              <div className="mt-6 border-t border-border pt-6">
                <Pagination
                  page={filters.page ?? 1}
                  totalPages={meta.totalPages}
                  total={meta.total}
                  limit={filters.limit ?? 12}
                  onPageChange={setPage}
                  onLimitChange={setLimit}
                  showLimitSelector
                  showSummary
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Mobile filter drawer ── */}
      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        filters={filters}
        activeCount={activeFilterCount}
        onCategoryChange={setCategory}
        onBrandToggle={toggleBrand}
        onPriceChange={setPriceRange}
        onRatingChange={setRating}
        onBooleanToggle={toggleBoolean}
        onReset={resetFilters}
      />

      {/* ── Quick view modal ── */}
      <ProductQuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
