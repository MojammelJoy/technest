/**
 * Product API Service
 * All methods currently route to mock data.
 * When backend is ready: remove the mock import lines and return `api.*` calls.
 */
import { getKey, getPaginated, postKey, patchKey, del } from "@/services/axiosInstance";
import { mockProductApi, products as mockProductsList, getCategoryById, getBrandById } from "@/data";
import { env } from "@/config/env";
import type { Product, ProductSummary, PaginatedResponse, SearchFilters } from "@/types";

const ENDPOINT = "/products";

function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/* The frontend's ProductStatus is lowercase ("draft"|"published"|
   "archived") everywhere — components, the mock layer, this file's own
   Product type. The real backend's Prisma enum is uppercase. Rather
   than spread casing conversions through the UI, translate once here,
   at the network boundary, right before the request leaves the app. */
function toBackendPayload(data: Partial<Product>): Record<string, unknown> {
  return { ...data, ...(data.status ? { status: data.status.toUpperCase() } : {}) };
}

/* Builds a fully-shaped mock Product from the admin form's partial input
   — mirrors what a real backend would fill in server-side (ids,
   timestamps, computed flags) so the mock array stays a valid Product[]
   and admin CRUD actually persists for the rest of the session instead
   of silently vanishing on the next read. */
function buildMockProduct(data: Partial<Product>, existing?: Product): Product {
  const categoryId = data.categoryId ?? existing?.categoryId ?? "";
  const brandId = data.brandId ?? existing?.brandId ?? "";
  const category = getCategoryById(categoryId);
  const brand = getBrandById(brandId);
  const name = data.name ?? existing?.name ?? "Untitled Product";
  const now = new Date().toISOString();

  return {
    id: existing?.id ?? `product-${Date.now()}`,
    name,
    slug: existing?.slug ?? slugify(name),
    sku: data.sku ?? existing?.sku ?? `SKU-${Date.now()}`,
    shortDescription: data.shortDescription ?? existing?.shortDescription ?? "",
    description: data.description ?? existing?.description ?? "",
    price: data.price ?? existing?.price ?? 0,
    compareAtPrice: data.compareAtPrice ?? existing?.compareAtPrice,
    discountPercent: existing?.discountPercent,
    images: data.images ?? existing?.images ?? [],
    thumbnailUrl: data.thumbnailUrl ?? existing?.thumbnailUrl ?? "/placeholder-product.png",
    categoryId,
    category: category ?? existing?.category ?? { id: categoryId, name: "Uncategorized", slug: "" },
    brandId,
    brand: brand ?? existing?.brand ?? { id: brandId, name: "Unknown", slug: "", logo: "" },
    tags: data.tags ?? existing?.tags ?? [],
    specs: data.specs ?? existing?.specs ?? [],
    variants: data.variants ?? existing?.variants ?? [],
    hasVariants: existing?.hasVariants ?? false,
    stock: data.stock ?? existing?.stock ?? 0,
    lowStockThreshold: existing?.lowStockThreshold ?? 5,
    isLowStock: (data.stock ?? existing?.stock ?? 0) <= (existing?.lowStockThreshold ?? 5),
    trackInventory: existing?.trackInventory ?? true,
    status: data.status ?? existing?.status ?? "draft",
    condition: existing?.condition ?? "new",
    isNew: existing?.isNew ?? true,
    isFeatured: data.isFeatured ?? existing?.isFeatured ?? false,
    isBestseller: existing?.isBestseller ?? false,
    isOnSale: !!(data.compareAtPrice ?? existing?.compareAtPrice),
    rating: existing?.rating ?? 0,
    reviewCount: existing?.reviewCount ?? 0,
    soldCount: existing?.soldCount ?? 0,
    viewCount: existing?.viewCount ?? 0,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export const productService = {
  /** List products with filtering, sorting, pagination */
  async list(filters: SearchFilters = {}): Promise<PaginatedResponse<ProductSummary>> {
    if (env.USE_MOCK_DATA) return mockProductApi.getAll(filters);
    return getPaginated<ProductSummary>(ENDPOINT, "products", filters as Record<string, unknown>);
  },

  /** Get a single product by slug */
  async getBySlug(slug: string): Promise<Product> {
    if (env.USE_MOCK_DATA) return mockProductApi.getBySlug(slug);
    return getKey<Product>(`${ENDPOINT}/${slug}`, "product");
  },

  /** Get featured products */
  async getFeatured(limit = 8): Promise<ProductSummary[]> {
    if (env.USE_MOCK_DATA) return mockProductApi.getFeatured(limit);
    return getKey<ProductSummary[]>(`${ENDPOINT}/featured`, "products", { limit });
  },

  /** Get bestsellers */
  async getBestsellers(limit = 8): Promise<ProductSummary[]> {
    if (env.USE_MOCK_DATA) return mockProductApi.getBestsellers(limit);
    return getKey<ProductSummary[]>(`${ENDPOINT}/bestsellers`, "products", { limit });
  },

  /** Get new arrivals — no dedicated backend endpoint exists; reuses the
   * main listing endpoint sorted newest-first (it supports sortBy=newest
   * natively), instead of pointing at a route that would 404. */
  async getNewArrivals(limit = 8): Promise<ProductSummary[]> {
    if (env.USE_MOCK_DATA) return mockProductApi.getNewArrivals(limit);
    return getKey<ProductSummary[]>(ENDPOINT, "products", { sortBy: "newest", limit });
  },

  /** Get flash sale products */
  async getFlashSale(limit = 6): Promise<ProductSummary[]> {
    if (env.USE_MOCK_DATA) return mockProductApi.getFlashSale(limit);
    return getKey<ProductSummary[]>(`${ENDPOINT}/flash-sale`, "products", { limit });
  },

  /** Search products (autocomplete) — no dedicated endpoint; reuses the
   * main listing endpoint's `q` filter. */
  async search(query: string): Promise<ProductSummary[]> {
    if (env.USE_MOCK_DATA) return mockProductApi.search(query);
    return getKey<ProductSummary[]>(ENDPOINT, "products", { q: query });
  },

  /** Get related products — no backend endpoint exists for this at all
   * (not even an approximate one); returns empty rather than calling a
   * route that would 404. */
  async getRelated(productId: string, limit = 6): Promise<ProductSummary[]> {
    if (env.USE_MOCK_DATA) return mockProductApi.getRelated(productId, limit);
    return [];
  },

  /** Paginated admin listing (includes drafts/archived, more filters) */
  async listForAdmin(params: Record<string, unknown> = {}): Promise<PaginatedResponse<ProductSummary>> {
    if (env.USE_MOCK_DATA) return mockProductApi.getAll(params as SearchFilters);
    return getPaginated<ProductSummary>(`${ENDPOINT}/admin`, "products", params);
  },

  /* ── Admin mutations (require auth) ── */
  async create(data: Partial<Product>): Promise<Product> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const created = buildMockProduct(data);
      mockProductsList.unshift(created);
      return created;
    }
    return postKey<Product>(ENDPOINT, "product", toBackendPayload(data));
  },

  /** Note: the backend only exposes PATCH for updates, not PUT. */
  async update(id: string, data: Partial<Product>): Promise<Product> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const index = mockProductsList.findIndex((p) => p.id === id);
      if (index === -1) throw new Error(`Product not found: ${id}`);
      const updated = buildMockProduct(data, mockProductsList[index]);
      mockProductsList[index] = updated;
      return updated;
    }
    return patchKey<Product>(`${ENDPOINT}/${id}`, "product", toBackendPayload(data));
  },

  async patchStatus(id: string, status: Product["status"]): Promise<Product> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 400));
      const index = mockProductsList.findIndex((p) => p.id === id);
      if (index === -1) throw new Error(`Product not found: ${id}`);
      const updated = { ...mockProductsList[index], status, updatedAt: new Date().toISOString() };
      mockProductsList[index] = updated;
      return updated;
    }
    return patchKey<Product>(`${ENDPOINT}/${id}`, "product", { status: status.toUpperCase() });
  },

  async delete(id: string): Promise<void> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 400));
      const index = mockProductsList.findIndex((p) => p.id === id);
      if (index !== -1) mockProductsList.splice(index, 1);
      return;
    }
    return del<void>(`${ENDPOINT}/${id}`);
  },

  /** No bulk-delete endpoint exists on the backend yet — falls back to
   * sequential single deletes so the admin bulk-action UI still works
   * end-to-end against the real API. */
  async bulkDelete(ids: string[]): Promise<void> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const idSet = new Set(ids);
      for (let i = mockProductsList.length - 1; i >= 0; i--) {
        if (idSet.has(mockProductsList[i].id)) mockProductsList.splice(i, 1);
      }
      return;
    }
    await Promise.all(ids.map((id) => del<void>(`${ENDPOINT}/${id}`)));
  },
};
