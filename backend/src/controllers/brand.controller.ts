import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as brandService from "@services/brand.service";
import type { CreateBrandInput, UpdateBrandInput, BrandQueryInput } from "@validators/brand.validator";

export const listBrands = asyncHandler(async (req: Request, res: Response) => {
  const brands = await brandService.listBrands(req.query as unknown as BrandQueryInput);
  sendSuccess(res, { brands });
});

export const getBrandBySlug = asyncHandler(async (req: Request, res: Response) => {
  const brand = await brandService.getBrandBySlug(req.params.slug!);
  sendSuccess(res, { brand });
});

export const createBrand = asyncHandler(async (req: Request, res: Response) => {
  const brand = await brandService.createBrand(req.body as CreateBrandInput);
  sendSuccess(res, { brand }, 201);
});

export const updateBrand = asyncHandler(async (req: Request, res: Response) => {
  const brand = await brandService.updateBrand(req.params.id!, req.body as UpdateBrandInput);
  sendSuccess(res, { brand });
});

export const deleteBrand = asyncHandler(async (req: Request, res: Response) => {
  await brandService.deleteBrand(req.params.id!);
  sendSuccess(res, { message: "Brand deleted successfully" });
});
