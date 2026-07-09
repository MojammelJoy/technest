import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS, CACHE_TIMES } from "@/constants";
import { mockReviewApi } from "@/data";
import { productService, categoryService, brandService } from "@/services";
import type { SearchFilters } from "@/types";

/* ── Product List ── */
export function useProducts(filters: SearchFilters = {}) {
  return useQuery({
    queryKey: [QUERY_KEYS.PRODUCTS, filters],
    queryFn:  () => productService.list(filters),
    staleTime: 1000 * 60 * 5,
    placeholderData: (prev) => prev,
  });
}

/* ── Single Product ── */
export function useProduct(slug: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.PRODUCT, slug],
    queryFn:  () => productService.getBySlug(slug),
    enabled:  !!slug,
    staleTime: 1000 * 60 * 10,
  });
}

/* ── Featured Products ── */
export function useFeaturedProducts(limit = 8) {
  return useQuery({
    queryKey: [QUERY_KEYS.FEATURED_PRODUCTS, limit],
    queryFn:  () => productService.getFeatured(limit),
    staleTime: 1000 * 60 * 15,
  });
}

/* ── Bestsellers ── */
export function useBestsellers(limit = 8) {
  return useQuery({
    queryKey: [QUERY_KEYS.BESTSELLERS, limit],
    queryFn:  () => productService.getBestsellers(limit),
    staleTime: 1000 * 60 * 15,
  });
}

/* ── New Arrivals ── */
export function useNewArrivals(limit = 8) {
  return useQuery({
    queryKey: ["new-arrivals", limit],
    queryFn:  () => productService.getNewArrivals(limit),
    staleTime: 1000 * 60 * 15,
  });
}

/* ── Flash Sale ── */
export function useFlashSale(limit = 6) {
  return useQuery({
    queryKey: [QUERY_KEYS.FLASH_SALE, limit],
    queryFn:  () => productService.getFlashSale(limit),
    staleTime: 1000 * 60 * 5,
  });
}

/* ── Related Products ── */
export function useRelatedProducts(productId: string, limit = 6) {
  return useQuery({
    queryKey: [QUERY_KEYS.RELATED_PRODUCTS, productId, limit],
    queryFn:  () => productService.getRelated(productId, limit),
    enabled:  !!productId,
    staleTime: 1000 * 60 * 10,
  });
}

/* ── Search ── */
export function useProductSearch(query: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.SEARCH, query],
    queryFn:  () => productService.search(query),
    enabled:  query.trim().length > 1,
    staleTime: 1000 * 60 * 2,
  });
}

/* ── Reviews ── */
export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.REVIEWS, productId],
    queryFn:  () => mockReviewApi.getByProduct(productId),
    enabled:  !!productId,
    staleTime: 1000 * 60 * 10,
  });
}

/* ── Categories ── */
export function useCategories() {
  return useQuery({
    queryKey: [QUERY_KEYS.CATEGORIES],
    queryFn:  () => categoryService.list(),
    /* Short-lived — this list feeds admin dropdowns (e.g. the product
       form's Category select) that need to reflect a category created
       moments ago on a different page, not just after a hard refresh. */
    staleTime: CACHE_TIMES.SHORT,
  });
}

export function useCategory(slug: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.CATEGORY, slug],
    queryFn:  () => categoryService.getBySlug(slug),
    enabled:  !!slug,
    staleTime: 1000 * 60 * 60,
  });
}

/* ── Brands ── */
export function useBrands() {
  return useQuery({
    queryKey: [QUERY_KEYS.BRANDS],
    queryFn:  () => brandService.list(),
    /* Short-lived — same reasoning as useCategories() above. */
    staleTime: CACHE_TIMES.SHORT,
  });
}

export function useBrand(slug: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.BRAND, slug],
    queryFn:  () => brandService.getBySlug(slug),
    enabled:  !!slug,
    staleTime: 1000 * 60 * 60,
  });
}
