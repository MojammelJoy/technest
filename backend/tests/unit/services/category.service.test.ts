import { describe, it, expect } from "vitest";
import { prismaMock } from "../../helpers/prismaMock";
import { makeCategory } from "../../helpers/fixtures";
import * as categoryService from "@services/category.service";
import { BadRequestError, NotFoundError } from "@utils/AppError";

describe("listCategories", () => {
  it("applies isActive and parentId filters when provided", async () => {
    prismaMock.category.findMany.mockResolvedValue([]);
    await categoryService.listCategories({ isActive: true, parentId: "parent_1" });
    expect(prismaMock.category.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true, parentId: "parent_1" } })
    );
  });
});

describe("getCategoryBySlug", () => {
  it("throws NotFoundError for an unknown slug", async () => {
    prismaMock.category.findUnique.mockResolvedValue(null);
    await expect(categoryService.getCategoryBySlug("missing")).rejects.toThrow(NotFoundError);
  });

  it("returns the category when found", async () => {
    prismaMock.category.findUnique.mockResolvedValue(makeCategory({ slug: "laptops" }) as never);
    const result = await categoryService.getCategoryBySlug("laptops");
    expect(result.slug).toBe("laptops");
  });
});

describe("createCategory", () => {
  it("throws BadRequestError when parentId doesn't exist", async () => {
    prismaMock.category.findUnique.mockResolvedValue(null);
    await expect(
      categoryService.createCategory({ name: "Sub", parentId: "missing_parent", isActive: true, sortOrder: 0 })
    ).rejects.toThrow(BadRequestError);
  });

  it("generates a slug from the name when none is given", async () => {
    prismaMock.category.findUnique.mockResolvedValue(null); // slug not taken
    prismaMock.category.create.mockResolvedValue(makeCategory({ slug: "new-category" }));

    const result = await categoryService.createCategory({ name: "New Category", isActive: true, sortOrder: 0 });
    expect(result.slug).toBe("new-category");
  });
});

describe("updateCategory", () => {
  it("throws NotFoundError for a missing category", async () => {
    prismaMock.category.findUnique.mockResolvedValue(null);
    await expect(categoryService.updateCategory("missing", { name: "x" })).rejects.toThrow(NotFoundError);
  });

  it("throws BadRequestError when a category is set as its own parent", async () => {
    prismaMock.category.findUnique.mockResolvedValue(makeCategory({ id: "cat_1" }));
    await expect(categoryService.updateCategory("cat_1", { parentId: "cat_1" })).rejects.toThrow(
      /own parent/
    );
  });

  it("throws BadRequestError when the new parentId doesn't exist", async () => {
    prismaMock.category.findUnique
      .mockResolvedValueOnce(makeCategory({ id: "cat_1" })) // the category being updated
      .mockResolvedValueOnce(null); // the parent lookup
    await expect(categoryService.updateCategory("cat_1", { parentId: "missing" })).rejects.toThrow(
      /Parent category not found/
    );
  });

  it("updates successfully with a valid parent change", async () => {
    prismaMock.category.findUnique
      .mockResolvedValueOnce(makeCategory({ id: "cat_1" }))
      .mockResolvedValueOnce(makeCategory({ id: "cat_2" }));
    prismaMock.category.update.mockResolvedValue(makeCategory({ id: "cat_1", parentId: "cat_2" }));

    const result = await categoryService.updateCategory("cat_1", { parentId: "cat_2" });
    expect(result.parentId).toBe("cat_2");
  });
});

describe("deleteCategory", () => {
  it("throws NotFoundError for a missing category", async () => {
    prismaMock.category.findUnique.mockResolvedValue(null);
    await expect(categoryService.deleteCategory("missing")).rejects.toThrow(NotFoundError);
  });

  it("throws ConflictError when the category has products", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      ...makeCategory(),
      _count: { products: 2, children: 0 },
    } as never);
    await expect(categoryService.deleteCategory("cat_1")).rejects.toThrow(/still has products/);
  });

  it("throws ConflictError when the category has subcategories", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      ...makeCategory(),
      _count: { products: 0, children: 3 },
    } as never);
    await expect(categoryService.deleteCategory("cat_1")).rejects.toThrow(/still has subcategories/);
  });

  it("deletes when there are no products or subcategories", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      ...makeCategory(),
      _count: { products: 0, children: 0 },
    } as never);
    prismaMock.category.delete.mockResolvedValue({} as never);

    await categoryService.deleteCategory("cat_1");
    expect(prismaMock.category.delete).toHaveBeenCalledWith({ where: { id: "cat_1" } });
  });
});
