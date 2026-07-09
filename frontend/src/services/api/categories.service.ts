import { getKey, postKey, patchKey, del } from "@/services/axiosInstance";
import { mockCategoryApi, categories as mockCategoriesList } from "@/data";
import { env } from "@/config/env";
import type { Category } from "@/types";

const ENDPOINT = "/categories";

function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/* Mirrors buildMockProduct() in products.service.ts — constructs a fully
   valid mock Category from partial admin-form input so the shared array
   stays consistent and admin CRUD actually persists for the session. */
function buildMockCategory(data: Partial<Category>, existing?: Category): Category {
  const name = data.name ?? existing?.name ?? "Untitled Category";
  const now = new Date().toISOString();

  return {
    id: existing?.id ?? `cat-${Date.now()}`,
    name,
    slug: data.slug ?? existing?.slug ?? slugify(name),
    description: data.description ?? existing?.description ?? "",
    image: data.image ?? existing?.image ?? "",
    icon: data.icon ?? existing?.icon ?? "Grid2X2",
    parentId: data.parentId ?? existing?.parentId ?? null,
    productCount: existing?.productCount ?? 0,
    isActive: data.isActive ?? existing?.isActive ?? true,
    sortOrder: existing?.sortOrder ?? mockCategoriesList.length,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export const categoryService = {
  async list(): Promise<Category[]> {
    if (env.USE_MOCK_DATA) return mockCategoryApi.getAll();
    return getKey<Category[]>(ENDPOINT, "categories");
  },

  async getBySlug(slug: string): Promise<Category> {
    if (env.USE_MOCK_DATA) return mockCategoryApi.getBySlug(slug);
    return getKey<Category>(`${ENDPOINT}/${slug}`, "category");
  },

  /* ── Admin mutations (require auth) ── */
  async create(data: Partial<Category>): Promise<Category> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const created = buildMockCategory(data);
      mockCategoriesList.unshift(created);
      return created;
    }
    return postKey<Category>(ENDPOINT, "category", data);
  },

  async update(id: string, data: Partial<Category>): Promise<Category> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 500));
      const index = mockCategoriesList.findIndex((c) => c.id === id);
      if (index === -1) throw new Error(`Category not found: ${id}`);
      const updated = buildMockCategory(data, mockCategoriesList[index]);
      mockCategoriesList[index] = updated;
      return updated;
    }
    return patchKey<Category>(`${ENDPOINT}/${id}`, "category", data);
  },

  async delete(id: string): Promise<void> {
    if (env.USE_MOCK_DATA) {
      await new Promise((r) => setTimeout(r, 400));
      const index = mockCategoriesList.findIndex((c) => c.id === id);
      if (index !== -1) mockCategoriesList.splice(index, 1);
      return;
    }
    return del<void>(`${ENDPOINT}/${id}`);
  },
};
