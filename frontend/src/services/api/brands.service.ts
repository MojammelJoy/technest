import { getKey, postKey, patchKey, del } from "@/services/axiosInstance";
import { mockBrandApi, brands as mockBrandsList } from "@/data";
import { env } from "@/config/env";
import type { Brand } from "@/types";

const ENDPOINT = "/brands";

function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/* Mirrors buildMockProduct() in products.service.ts — constructs a fully
   valid mock Brand from partial admin-form input so the shared array
   stays consistent and admin CRUD actually persists for the session. */
function buildMockBrand(data: Partial<Brand>, existing?: Brand): Brand {
  const name = data.name ?? existing?.name ?? "Untitled Brand";
  const now = new Date().toISOString();

  return {
    id: existing?.id ?? `brand-${Date.now()}`,
    name,
    slug: data.slug ?? existing?.slug ?? slugify(name),
    description: data.description ?? existing?.description ?? "",
    logo: data.logo ?? existing?.logo ?? "",
    banner: data.banner ?? existing?.banner,
    website: data.website ?? existing?.website,
    productCount: existing?.productCount ?? 0,
    isActive: data.isActive ?? existing?.isActive ?? true,
    isFeatured: data.isFeatured ?? existing?.isFeatured ?? false,
    foundedYear: data.foundedYear ?? existing?.foundedYear,
    origin: data.origin ?? existing?.origin,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export const brandService = {
  async list(): Promise<Brand[]> {
    if (env.USE_MOCK_DATA) return mockBrandApi.getAll();
    return getKey<Brand[]>(ENDPOINT, "brands");
  },

  async getBySlug(slug: string): Promise<Brand> {
    if (env.USE_MOCK_DATA) return mockBrandApi.getBySlug(slug);
    return getKey<Brand>(`${ENDPOINT}/${slug}`, "brand");
  },

  /* ── Admin mutations (require auth) ── */
  async create(data: Partial<Brand>): Promise<Brand> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const created = buildMockBrand(data);
      mockBrandsList.unshift(created);
      return created;
    }
    return postKey<Brand>(ENDPOINT, "brand", data);
  },

  async update(id: string, data: Partial<Brand>): Promise<Brand> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const index = mockBrandsList.findIndex((b) => b.id === id);
      if (index === -1) throw new Error(`Brand not found: ${id}`);
      const updated = buildMockBrand(data, mockBrandsList[index]);
      mockBrandsList[index] = updated;
      return updated;
    }
    return patchKey<Brand>(`${ENDPOINT}/${id}`, "brand", data);
  },

  async delete(id: string): Promise<void> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 400));
      const index = mockBrandsList.findIndex((b) => b.id === id);
      if (index !== -1) mockBrandsList.splice(index, 1);
      return;
    }
    return del<void>(`${ENDPOINT}/${id}`);
  },
};
