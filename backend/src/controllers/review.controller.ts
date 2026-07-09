import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as reviewService from "@services/review.service";
import type {
  CreateReviewInput,
  UpdateReviewInput,
  ReviewQueryInput,
  ModerateReviewInput,
} from "@validators/review.validator";

function isAdminUser(req: Request): boolean {
  return req.user!.role === "ADMIN" || req.user!.role === "SUPERADMIN";
}

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const { reviews, meta } = await reviewService.listReviews(req.query as unknown as ReviewQueryInput);
  sendSuccess(res, { reviews }, 200, { pagination: meta });
});

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await reviewService.createReview(req.user!.id, req.body as CreateReviewInput);
  sendSuccess(res, { review }, 201);
});

export const updateReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await reviewService.updateReview(req.user!.id, isAdminUser(req), req.params.id!, req.body as UpdateReviewInput);
  sendSuccess(res, { review });
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  await reviewService.deleteReview(req.user!.id, isAdminUser(req), req.params.id!);
  sendSuccess(res, { message: "Review deleted successfully" });
});

export const moderateReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await reviewService.moderateReview(req.params.id!, (req.body as ModerateReviewInput).status);
  sendSuccess(res, { review });
});
