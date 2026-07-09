import { describe, it, expect } from "vitest";
import { prismaMock } from "../../helpers/prismaMock";
import { makeBrand } from "../../helpers/fixtures";
import * as brandService from "@services/brand.service";
import { NotFoundError } from "@utils/AppError";

describe("listBrands", () => {
  it("applies isActive and isFeatured filters when provided", async () => {
    prismaMock.brand.findMany.mockResolvedValue([]);
    await brandService.listBrands({ isActive: true, isFeatured: false });
    expect(prismaMock.brand.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true, isFeatured: false } })
    );
  });
});

describe("getBrandBySlug", () => {
  it("throws NotFoundError for an unknown slug", async () => {
    prismaMock.brand.findUnique.mockResolvedValue(null);
    await expect(brandService.getBrandBySlug("missing")).rejects.toThrow(NotFoundError);
  });

  it("returns the brand when found", async () => {
    prismaMock.brand.findUnique.mockResolvedValue(makeBrand({ slug: "acme" }));
    const result = await brandService.getBrandBySlug("acme");
    expect(result.slug).toBe("acme");
  });
});

describe("createBrand", () => {
  it("generates a slug from the name when none is given", async () => {
    prismaMock.brand.findUnique.mockResolvedValue(null);
    prismaMock.brand.create.mockResolvedValue(makeBrand({ slug: "new-brand" }));

    const result = await brandService.createBrand({ name: "New Brand", isActive: true, isFeatured: false });
    expect(result.slug).toBe("new-brand");
  });

  it("uses the explicit slug when provided", async () => {
    prismaMock.brand.create.mockResolvedValue(makeBrand({ slug: "custom" }));
    await brandService.createBrand({ name: "New Brand", slug: "custom", isActive: true, isFeatured: false });
    expect(prismaMock.brand.findUnique).not.toHaveBeenCalled();
  });
});

describe("updateBrand", () => {
  it("throws NotFoundError for a missing brand", async () => {
    prismaMock.brand.findUnique.mockResolvedValue(null);
    await expect(brandService.updateBrand("missing", { name: "x" })).rejects.toThrow(NotFoundError);
  });

  it("updates when the brand exists", async () => {
    prismaMock.brand.findUnique.mockResolvedValue(makeBrand());
    prismaMock.brand.update.mockResolvedValue(makeBrand({ name: "Updated" }));
    const result = await brandService.updateBrand("brand_1", { name: "Updated" });
    expect(result.name).toBe("Updated");
  });
});

describe("deleteBrand", () => {
  it("throws NotFoundError for a missing brand", async () => {
    prismaMock.brand.findUnique.mockResolvedValue(null);
    await expect(brandService.deleteBrand("missing")).rejects.toThrow(NotFoundError);
  });

  it("throws ConflictError when the brand has products", async () => {
    prismaMock.brand.findUnique.mockResolvedValue({ ...makeBrand(), _count: { products: 1 } } as never);
    await expect(brandService.deleteBrand("brand_1")).rejects.toThrow(/still has products/);
  });

  it("deletes when there are no products", async () => {
    prismaMock.brand.findUnique.mockResolvedValue({ ...makeBrand(), _count: { products: 0 } } as never);
    prismaMock.brand.delete.mockResolvedValue({} as never);
    await brandService.deleteBrand("brand_1");
    expect(prismaMock.brand.delete).toHaveBeenCalledWith({ where: { id: "brand_1" } });
  });
});
