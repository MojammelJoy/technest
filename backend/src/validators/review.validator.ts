import { z } from "zod";
import { paginationQuerySchema } from "@validators/common.validator";

export const createReviewSchema = z.object({
  productId: z.string().cuid("Invalid product id"),
  rating: z.coerce.number().int().min(1, "Rating must be between 1 and 5").max(5),
  title: z.string().max(150).trim().optional(),
  comment: z.string().min(10, "Review must be at least 10 characters").max(2000).trim(),
});

export const updateReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5).optional(),
  title: z.string().max(150).trim().optional(),
  comment: z.string().min(10, "Review must be at least 10 characters").max(2000).trim().optional(),
});

export const reviewQuerySchema = paginationQuerySchema.extend({
  productId: z.string().cuid().optional(),
});

export const moderateReviewSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ReviewQueryInput = z.infer<typeof reviewQuerySchema>;
export type ModerateReviewInput = z.infer<typeof moderateReviewSchema>;
