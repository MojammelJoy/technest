import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as categoryService from "@services/category.service";
import type { CreateCategoryInput, UpdateCategoryInput, CategoryQueryInput } from "@validators/category.validator";

export const listCategories = asyncHandler(async (req: Request, res: Response) => {
  const categories = await categoryService.listCategories(req.query as unknown as CategoryQueryInput);
  sendSuccess(res, { categories });
});

export const getCategoryBySlug = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoryService.getCategoryBySlug(req.params.slug!);
  sendSuccess(res, { category });
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoryService.createCategory(req.body as CreateCategoryInput);
  sendSuccess(res, { category }, 201);
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await categoryService.updateCategory(req.params.id!, req.body as UpdateCategoryInput);
  sendSuccess(res, { category });
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  await categoryService.deleteCategory(req.params.id!);
  sendSuccess(res, { message: "Category deleted successfully" });
});
