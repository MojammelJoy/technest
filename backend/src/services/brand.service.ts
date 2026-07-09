import { prisma } from "@lib/prisma";
import { ensureUniqueSlug } from "@utils/slugify";
import { ConflictError, NotFoundError } from "@utils/AppError";
import type { Brand } from "@prisma/client";
import type { CreateBrandInput, UpdateBrandInput, BrandQueryInput } from "@validators/brand.validator";

export async function listBrands(query: BrandQueryInput): Promise<Brand[]> {
  return prisma.brand.findMany({
    where: {
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.isFeatured !== undefined ? { isFeatured: query.isFeatured } : {}),
    },
    orderBy: { name: "asc" },
  });
}

export async function getBrandBySlug(slug: string): Promise<Brand> {
  const brand = await prisma.brand.findUnique({ where: { slug } });
  if (!brand) {
    throw new NotFoundError("Brand not found");
  }
  return brand;
}

export async function createBrand(input: CreateBrandInput): Promise<Brand> {
  const slug = input.slug ?? (await ensureUniqueSlug(input.name, async (candidate) => {
    const existing = await prisma.brand.findUnique({ where: { slug: candidate } });
    return existing !== null;
  }));

  return prisma.brand.create({ data: { ...input, slug } });
}

export async function updateBrand(id: string, input: UpdateBrandInput): Promise<Brand> {
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) {
    throw new NotFoundError("Brand not found");
  }

  return prisma.brand.update({ where: { id }, data: input });
}

export async function deleteBrand(id: string): Promise<void> {
  const brand = await prisma.brand.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!brand) {
    throw new NotFoundError("Brand not found");
  }

  if (brand._count.products > 0) {
    throw new ConflictError("Cannot delete a brand that still has products assigned to it");
  }

  await prisma.brand.delete({ where: { id } });
}
