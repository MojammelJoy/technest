import { prisma } from "@lib/prisma";
import { ensureUniqueSlug } from "@utils/slugify";
import { BadRequestError, ConflictError, NotFoundError } from "@utils/AppError";
import type { Category } from "@prisma/client";
import type { CreateCategoryInput, UpdateCategoryInput, CategoryQueryInput } from "@validators/category.validator";

export async function listCategories(query: CategoryQueryInput): Promise<Category[]> {
  return prisma.category.findMany({
    where: {
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.parentId !== undefined ? { parentId: query.parentId } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { children: true },
  });
}

export async function getCategoryBySlug(slug: string): Promise<Category> {
  const category = await prisma.category.findUnique({ where: { slug }, include: { children: true } });
  if (!category) {
    throw new NotFoundError("Category not found");
  }
  return category;
}

export async function createCategory(input: CreateCategoryInput): Promise<Category> {
  if (input.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: input.parentId } });
    if (!parent) {
      throw new BadRequestError("Parent category not found");
    }
  }

  const slug = input.slug ?? (await ensureUniqueSlug(input.name, async (candidate) => {
    const existing = await prisma.category.findUnique({ where: { slug: candidate } });
    return existing !== null;
  }));

  return prisma.category.create({ data: { ...input, slug } });
}

export async function updateCategory(id: string, input: UpdateCategoryInput): Promise<Category> {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new NotFoundError("Category not found");
  }

  if (input.parentId) {
    if (input.parentId === id) {
      throw new BadRequestError("A category cannot be its own parent");
    }
    const parent = await prisma.category.findUnique({ where: { id: input.parentId } });
    if (!parent) {
      throw new BadRequestError("Parent category not found");
    }
  }

  return prisma.category.update({ where: { id }, data: input });
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true, children: true } } },
  });
  if (!category) {
    throw new NotFoundError("Category not found");
  }

  if (category._count.products > 0) {
    throw new ConflictError("Cannot delete a category that still has products assigned to it");
  }
  if (category._count.children > 0) {
    throw new ConflictError("Cannot delete a category that still has subcategories");
  }

  await prisma.category.delete({ where: { id } });
}
