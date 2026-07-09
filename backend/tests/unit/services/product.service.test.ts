import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";
import { makeProduct, makeCategory, makeBrand } from "../../helpers/fixtures";
import * as productService from "@services/product.service";
import { BadRequestError, ConflictError, NotFoundError } from "@utils/AppError";

const cuid = "clh3x8f9q0000qzrmn831i7hb";

function productWithRelations(overrides = {}) {
  return { ...makeProduct(overrides), category: makeCategory(), brand: makeBrand(), images: [], specs: [], variants: [] };
}

describe("listProducts", () => {
  it("scopes to PUBLISHED only", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await productService.listProducts({ page: 1, limit: 20, sortBy: "newest" });

    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ status: "PUBLISHED" }) })
    );
  });

  it("throws BadRequestError for an unknown category filter", async () => {
    prismaMock.category.findUnique.mockResolvedValue(null);
    await expect(
      productService.listProducts({ page: 1, limit: 20, sortBy: "newest", category: "nonexistent" })
    ).rejects.toThrow(BadRequestError);
  });

  it("resolves a valid category slug to its id", async () => {
    prismaMock.category.findUnique.mockResolvedValue(makeCategory({ id: "cat_x", slug: "laptops" }));
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await productService.listProducts({ page: 1, limit: 20, sortBy: "newest", category: "laptops" });

    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ categoryId: "cat_x" }) })
    );
  });

  it("resolves comma-separated brand slugs to ids", async () => {
    prismaMock.brand.findMany.mockResolvedValue([{ id: "brand_a" }, { id: "brand_b" }] as never);
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await productService.listProducts({ page: 1, limit: 20, sortBy: "newest", brand: "acme, zeta" });

    expect(prismaMock.brand.findMany).toHaveBeenCalledWith({
      where: { slug: { in: ["acme", "zeta"] } },
      select: { id: true },
    });
    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ brandId: { in: ["brand_a", "brand_b"] } }) })
    );
  });

  it.each([
    ["price_asc", { price: "asc" }],
    ["price_desc", { price: "desc" }],
    ["rating", { rating: "desc" }],
    ["bestselling", { soldCount: "desc" }],
    ["newest", { createdAt: "desc" }],
    ["relevance", { createdAt: "desc" }],
  ] as const)("maps sortBy=%s to the correct orderBy", async (sortBy, expectedOrderBy) => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await productService.listProducts({ page: 1, limit: 20, sortBy });

    expect(prismaMock.product.findMany).toHaveBeenCalledWith(expect.objectContaining({ orderBy: expectedOrderBy }));
  });
});

describe("listProductsForAdmin", () => {
  it("passes the requested status through instead of hardcoding PUBLISHED", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await productService.listProductsForAdmin({ page: 1, limit: 20, sortBy: "newest", status: "DRAFT" });

    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ status: "DRAFT" }) })
    );
  });

  it("omits the status filter entirely (all statuses) when not specified", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await productService.listProductsForAdmin({ page: 1, limit: 20, sortBy: "newest" });

    const callArg = prismaMock.product.findMany.mock.calls[0]![0]!;
    expect(callArg.where).not.toHaveProperty("status");
  });
});

describe("getFeaturedProducts / getBestsellers", () => {
  it("filters featured products to PUBLISHED + isFeatured", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    await productService.getFeaturedProducts({ limit: 8 });
    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: "PUBLISHED", isFeatured: true }, take: 8 })
    );
  });

  it("filters bestsellers to PUBLISHED + isBestseller, sorted by soldCount", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    await productService.getBestsellers({ limit: 8 });
    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: "PUBLISHED", isBestseller: true }, orderBy: { soldCount: "desc" } })
    );
  });
});

describe("getFlashSaleProducts", () => {
  it("keeps only products discounted at least 15% and sorts by discount descending", async () => {
    prismaMock.product.findMany.mockResolvedValue([
      productWithRelations({ id: "p_small_discount", price: new Prisma.Decimal(95), compareAtPrice: new Prisma.Decimal(100) }), // 5%
      productWithRelations({ id: "p_big_discount", price: new Prisma.Decimal(60), compareAtPrice: new Prisma.Decimal(100) }), // 40%
      productWithRelations({ id: "p_mid_discount", price: new Prisma.Decimal(80), compareAtPrice: new Prisma.Decimal(100) }), // 20%
    ] as never);

    const result = await productService.getFlashSaleProducts({ limit: 10 });

    expect(result.map((p) => p.id)).toEqual(["p_big_discount", "p_mid_discount"]);
  });

  it("respects the limit after filtering and sorting", async () => {
    prismaMock.product.findMany.mockResolvedValue([
      productWithRelations({ id: "p1", price: new Prisma.Decimal(50), compareAtPrice: new Prisma.Decimal(100) }),
      productWithRelations({ id: "p2", price: new Prisma.Decimal(40), compareAtPrice: new Prisma.Decimal(100) }),
    ] as never);

    const result = await productService.getFlashSaleProducts({ limit: 1 });
    expect(result).toHaveLength(1);
    expect(result[0]!.id).toBe("p2"); // 60% off, the bigger discount
  });
});

describe("getProductBySlug", () => {
  it("throws NotFoundError for an unknown slug", async () => {
    prismaMock.product.findUnique.mockResolvedValue(null);
    await expect(productService.getProductBySlug("missing")).rejects.toThrow(NotFoundError);
  });

  it("returns the product detail and best-effort increments the view count", async () => {
    prismaMock.product.findUnique.mockResolvedValue(productWithRelations({ id: "p1", slug: "test" }) as never);
    prismaMock.product.update.mockResolvedValue({} as never);

    const result = await productService.getProductBySlug("test");

    expect(result.id).toBe("p1");
    expect(prismaMock.product.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { viewCount: { increment: 1 } },
    });
  });

  it("does not fail the request when the view-count update rejects", async () => {
    prismaMock.product.findUnique.mockResolvedValue(productWithRelations({ id: "p1", slug: "test" }) as never);
    prismaMock.product.update.mockRejectedValue(new Error("db hiccup"));

    await expect(productService.getProductBySlug("test")).resolves.toBeDefined();
  });
});

const validCreateInput = {
  name: "Test Laptop",
  sku: "SKU-001",
  shortDescription: "A great laptop for everyone",
  description: "A great laptop with lots of features and specifications listed here",
  price: 999.99,
  thumbnailUrl: "https://example.com/img.jpg",
  categoryId: cuid,
  brandId: cuid,
  stock: 0,
  lowStockThreshold: 5,
  trackInventory: true,
  status: "DRAFT" as const,
  isNew: false,
  isFeatured: false,
  isBestseller: false,
  images: [],
  specs: [],
  variants: [],
};

describe("createProduct", () => {
  it("throws BadRequestError when the category doesn't exist", async () => {
    prismaMock.category.findUnique.mockResolvedValue(null);
    prismaMock.brand.findUnique.mockResolvedValue(makeBrand());
    await expect(productService.createProduct(validCreateInput)).rejects.toThrow(/Category not found/);
  });

  it("throws BadRequestError when the brand doesn't exist", async () => {
    prismaMock.category.findUnique.mockResolvedValue(makeCategory());
    prismaMock.brand.findUnique.mockResolvedValue(null);
    await expect(productService.createProduct(validCreateInput)).rejects.toThrow(/Brand not found/);
  });

  it("generates a unique slug from the name when none is provided", async () => {
    prismaMock.category.findUnique.mockResolvedValue(makeCategory());
    prismaMock.brand.findUnique.mockResolvedValueOnce(makeBrand()); // assertCategoryAndBrandExist
    prismaMock.product.findUnique.mockResolvedValue(null); // slug not taken
    prismaMock.product.create.mockResolvedValue(productWithRelations({ slug: "test-laptop" }) as never);

    const result = await productService.createProduct(validCreateInput);
    expect(result.slug).toBe("test-laptop");
  });

  it("uses the explicit slug when provided, skipping generation", async () => {
    prismaMock.category.findUnique.mockResolvedValue(makeCategory());
    prismaMock.brand.findUnique.mockResolvedValue(makeBrand());
    prismaMock.product.create.mockResolvedValue(productWithRelations({ slug: "custom-slug" }) as never);

    await productService.createProduct({ ...validCreateInput, slug: "custom-slug" });

    expect(prismaMock.product.findUnique).not.toHaveBeenCalled(); // no uniqueness check needed
  });
});

describe("updateProduct", () => {
  it("throws NotFoundError for a missing product", async () => {
    prismaMock.product.findUnique.mockResolvedValue(null);
    await expect(productService.updateProduct("missing", { name: "New name" })).rejects.toThrow(NotFoundError);
  });

  it("throws BadRequestError when the updated compareAtPrice is not greater than price", async () => {
    prismaMock.product.findUnique.mockResolvedValue(makeProduct({ price: new Prisma.Decimal(100) }));
    await expect(productService.updateProduct("p1", { compareAtPrice: 50 })).rejects.toThrow(BadRequestError);
  });

  it("re-validates category/brand existence only when they are being changed", async () => {
    prismaMock.product.findUnique.mockResolvedValue(makeProduct());
    prismaMock.category.findUnique.mockResolvedValue(null);

    await expect(productService.updateProduct("p1", { categoryId: cuid })).rejects.toThrow(/Category not found/);
  });

  it("updates successfully when nothing conflicts", async () => {
    prismaMock.product.findUnique.mockResolvedValue(makeProduct());
    prismaMock.product.update.mockResolvedValue(productWithRelations({ name: "Updated Name" }) as never);

    const result = await productService.updateProduct("p1", { name: "Updated Name" });
    expect(result.name).toBe("Updated Name");
  });
});

describe("deleteProduct", () => {
  it("throws NotFoundError for a missing product", async () => {
    prismaMock.product.findUnique.mockResolvedValue(null);
    await expect(productService.deleteProduct("missing")).rejects.toThrow(NotFoundError);
  });

  it("throws ConflictError when the product has existing orders", async () => {
    prismaMock.product.findUnique.mockResolvedValue({ ...makeProduct(), _count: { orderItems: 3 } } as never);
    await expect(productService.deleteProduct("p1")).rejects.toThrow(ConflictError);
  });

  it("deletes the product when it has never been ordered", async () => {
    prismaMock.product.findUnique.mockResolvedValue({ ...makeProduct(), _count: { orderItems: 0 } } as never);
    prismaMock.product.delete.mockResolvedValue({} as never);

    await productService.deleteProduct("p1");
    expect(prismaMock.product.delete).toHaveBeenCalledWith({ where: { id: "p1" } });
  });
});
