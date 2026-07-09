import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as productService from "@services/product.service";
import type {
  CreateProductInput,
  UpdateProductInput,
  ProductQueryInput,
  AdminProductQueryInput,
  CuratedProductQueryInput,
} from "@validators/product.validator";

export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const { products, meta } = await productService.listProducts(req.query as unknown as ProductQueryInput);
  sendSuccess(res, { products }, 200, { pagination: meta });
});

export const listProductsForAdmin = asyncHandler(async (req: Request, res: Response) => {
  const { products, meta } = await productService.listProductsForAdmin(req.query as unknown as AdminProductQueryInput);
  sendSuccess(res, { products }, 200, { pagination: meta });
});

export const getFeaturedProducts = asyncHandler(async (req: Request, res: Response) => {
  const products = await productService.getFeaturedProducts(req.query as unknown as CuratedProductQueryInput);
  sendSuccess(res, { products });
});

export const getBestsellers = asyncHandler(async (req: Request, res: Response) => {
  const products = await productService.getBestsellers(req.query as unknown as CuratedProductQueryInput);
  sendSuccess(res, { products });
});

export const getFlashSaleProducts = asyncHandler(async (req: Request, res: Response) => {
  const products = await productService.getFlashSaleProducts(req.query as unknown as CuratedProductQueryInput);
  sendSuccess(res, { products });
});

export const getProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.getProductBySlug(req.params.slug!);
  sendSuccess(res, { product });
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.createProduct(req.body as CreateProductInput);
  sendSuccess(res, { product }, 201);
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.updateProduct(req.params.id!, req.body as UpdateProductInput);
  sendSuccess(res, { product });
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  await productService.deleteProduct(req.params.id!);
  sendSuccess(res, { message: "Product deleted successfully" });
});
