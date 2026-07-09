import type { Prisma } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { ensureUniqueSlug } from "@utils/slugify";
import { getPaginationArgs, buildPaginationMeta, type PaginationMeta } from "@utils/pagination";
import { toProductDetail, toProductSummary } from "@utils/productMapper";
import { BadRequestError, ConflictError, NotFoundError } from "@utils/AppError";
import type { ProductDetailResponse, ProductSummaryResponse } from "@/types/product.types";
import type {
  CreateProductInput,
  UpdateProductInput,
  ProductQueryInput,
  AdminProductQueryInput,
  CuratedProductQueryInput,
} from "@validators/product.validator";

export const PRODUCT_INCLUDE = {
  category: true,
  brand: true,
  images: { orderBy: { order: "asc" } },
  specs: true,
  variants: true,
} satisfies Prisma.ProductInclude;

function buildOrderBy(sortBy: ProductQueryInput["sortBy"]): Prisma.ProductOrderByWithRelationInput {
  switch (sortBy) {
    case "price_asc":
      return { price: "asc" };
    case "price_desc":
      return { price: "desc" };
    case "rating":
      return { rating: "desc" };
    case "bestselling":
      return { soldCount: "desc" };
    case "newest":
    case "relevance":
    default:
      return { createdAt: "desc" };
  }
}

async function resolveCategoryFilter(categorySlug: string | undefined): Promise<string | undefined> {
  if (!categorySlug) return undefined;
  const category = await prisma.category.findUnique({ where: { slug: categorySlug } });
  if (!category) {
    throw new BadRequestError(`Unknown category filter: "${categorySlug}"`);
  }
  return category.id;
}

async function resolveBrandFilter(brandSlugs: string | undefined): Promise<string[] | undefined> {
  if (!brandSlugs) return undefined;
  const slugs = brandSlugs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (slugs.length === 0) return undefined;

  const brands = await prisma.brand.findMany({ where: { slug: { in: slugs } }, select: { id: true } });
  return brands.map((b) => b.id);
}

/* Shared by both the public listing (always PUBLISHED-only) and the
   admin listing (any status, or none to see everything) — every other
   filter behaves identically for both, so only the status handling
   needs to differ between the two callers. */
function buildWhere(
  query: ProductQueryInput,
  categoryId: string | undefined,
  brandIds: string[] | undefined,
  status: Prisma.ProductWhereInput["status"]
): Prisma.ProductWhereInput {
  return {
    ...(status !== undefined ? { status } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(brandIds ? { brandId: { in: brandIds } } : {}),
    ...(query.minPrice !== undefined || query.maxPrice !== undefined
      ? {
          price: {
            ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
            ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
          },
        }
      : {}),
    ...(query.rating !== undefined ? { rating: { gte: query.rating } } : {}),
    ...(query.inStock ? { stock: { gt: 0 } } : {}),
    ...(query.isFeatured !== undefined ? { isFeatured: query.isFeatured } : {}),
    ...(query.isNew !== undefined ? { isNew: query.isNew } : {}),
    ...(query.isBestseller !== undefined ? { isBestseller: query.isBestseller } : {}),
    /* compareAtPrice is only ever set when > price (enforced at write
       time), so "has a compareAtPrice" is equivalent to "is on sale". */
    ...(query.isOnSale !== undefined ? { compareAtPrice: query.isOnSale ? { not: null } : null } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" as const } },
            { shortDescription: { contains: query.q, mode: "insensitive" as const } },
            { sku: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
}

export async function listProducts(
  query: ProductQueryInput
): Promise<{ products: ProductSummaryResponse[]; meta: PaginationMeta }> {
  const [categoryId, brandIds] = await Promise.all([
    resolveCategoryFilter(query.category),
    resolveBrandFilter(query.brand),
  ]);

  const where = buildWhere(query, categoryId, brandIds, "PUBLISHED");
  const { skip, take } = getPaginationArgs(query);

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, include: PRODUCT_INCLUDE, orderBy: buildOrderBy(query.sortBy), skip, take }),
    prisma.product.count({ where }),
  ]);

  return {
    products: products.map(toProductSummary),
    meta: buildPaginationMeta(query, total),
  };
}

/* Same filters/sort/pagination as the public listing, but visible to
   every product status (or a specific one via ?status=) rather than
   only PUBLISHED — this is how an admin sees drafts and archived items. */
export async function listProductsForAdmin(
  query: AdminProductQueryInput
): Promise<{ products: ProductSummaryResponse[]; meta: PaginationMeta }> {
  const [categoryId, brandIds] = await Promise.all([
    resolveCategoryFilter(query.category),
    resolveBrandFilter(query.brand),
  ]);

  const where = buildWhere(query, categoryId, brandIds, query.status);
  const { skip, take } = getPaginationArgs(query);

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, include: PRODUCT_INCLUDE, orderBy: buildOrderBy(query.sortBy), skip, take }),
    prisma.product.count({ where }),
  ]);

  return {
    products: products.map(toProductSummary),
    meta: buildPaginationMeta(query, total),
  };
}

export async function getFeaturedProducts(query: CuratedProductQueryInput): Promise<ProductSummaryResponse[]> {
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED", isFeatured: true },
    include: PRODUCT_INCLUDE,
    orderBy: { createdAt: "desc" },
    take: query.limit,
  });
  return products.map(toProductSummary);
}

export async function getBestsellers(query: CuratedProductQueryInput): Promise<ProductSummaryResponse[]> {
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED", isBestseller: true },
    include: PRODUCT_INCLUDE,
    orderBy: { soldCount: "desc" },
    take: query.limit,
  });
  return products.map(toProductSummary);
}

/* Mirrors the frontend's mock-data definition of a "flash sale" item:
   on sale with a steep enough discount — there's no separate flash-sale
   entity/table, just a filtered, discount-sorted view of Product. */
const FLASH_SALE_MIN_DISCOUNT_PERCENT = 15;

export async function getFlashSaleProducts(query: CuratedProductQueryInput): Promise<ProductSummaryResponse[]> {
  /* discountPercent is computed, not stored, so it can't be an ORDER BY
     target in Prisma without raw SQL — fetch every on-sale product
     (bounded, since compareAtPrice is only ever set for genuine sale
     items) and rank by real discount% in memory instead of using
     compareAtPrice as an imprecise proxy for "biggest discount". */
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED", compareAtPrice: { not: null } },
    include: PRODUCT_INCLUDE,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return products
    .map(toProductSummary)
    .filter((p) => (p.discountPercent ?? 0) >= FLASH_SALE_MIN_DISCOUNT_PERCENT)
    .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
    .slice(0, query.limit);
}

export async function getProductBySlug(slug: string): Promise<ProductDetailResponse> {
  const product = await prisma.product.findUnique({ where: { slug }, include: PRODUCT_INCLUDE });
  if (!product) {
    throw new NotFoundError("Product not found");
  }

  /* Best-effort view counter — not worth failing the request over. */
  void prisma.product.update({ where: { id: product.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  return toProductDetail(product);
}

async function assertCategoryAndBrandExist(categoryId: string, brandId: string): Promise<void> {
  const [category, brand] = await Promise.all([
    prisma.category.findUnique({ where: { id: categoryId } }),
    prisma.brand.findUnique({ where: { id: brandId } }),
  ]);
  if (!category) throw new BadRequestError("Category not found");
  if (!brand) throw new BadRequestError("Brand not found");
}

export async function createProduct(input: CreateProductInput): Promise<ProductDetailResponse> {
  await assertCategoryAndBrandExist(input.categoryId, input.brandId);

  const slug = input.slug ?? (await ensureUniqueSlug(input.name, async (candidate) => {
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    return existing !== null;
  }));

  const { images, specs, variants, ...productData } = input;

  const product = await prisma.product.create({
    data: {
      ...productData,
      slug,
      images: { create: images },
      specs: { create: specs },
      variants: { create: variants },
    },
    include: PRODUCT_INCLUDE,
  });

  return toProductDetail(product);
}

export async function updateProduct(id: string, input: UpdateProductInput): Promise<ProductDetailResponse> {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Product not found");
  }

  if (input.categoryId || input.brandId) {
    await assertCategoryAndBrandExist(input.categoryId ?? existing.categoryId, input.brandId ?? existing.brandId);
  }

  const nextPrice = input.price ?? existing.price.toNumber();
  const nextCompareAtPrice = input.compareAtPrice ?? (existing.compareAtPrice ? existing.compareAtPrice.toNumber() : undefined);
  if (nextCompareAtPrice !== undefined && nextCompareAtPrice <= nextPrice) {
    throw new BadRequestError("compareAtPrice must be greater than price");
  }

  const { images, specs, variants, ...productData } = input;

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...productData,
      ...(images ? { images: { deleteMany: {}, create: images } } : {}),
      ...(specs ? { specs: { deleteMany: {}, create: specs } } : {}),
      ...(variants ? { variants: { deleteMany: {}, create: variants } } : {}),
    },
    include: PRODUCT_INCLUDE,
  });

  return toProductDetail(product);
}

export async function deleteProduct(id: string): Promise<void> {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { _count: { select: { orderItems: true } } },
  });
  if (!product) {
    throw new NotFoundError("Product not found");
  }

  /* OrderItem snapshots product details specifically so historical
     orders survive the product changing or disappearing — hard-deleting
     a product that's been ordered would break that guarantee (and the
     FK constraint would reject it anyway; this just gives a clear
     message instead of a raw database error). */
  if (product._count.orderItems > 0) {
    throw new ConflictError("Cannot delete a product that has existing orders — archive it instead");
  }

  await prisma.product.delete({ where: { id } });
}
