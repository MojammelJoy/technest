import { prisma } from "@lib/prisma";
import { getPaginationArgs, buildPaginationMeta, type PaginationMeta } from "@utils/pagination";
import { BadRequestError, ForbiddenError, NotFoundError } from "@utils/AppError";
import type { ReviewResponse, ReviewWithUser } from "@/types/review.types";
import type { CreateReviewInput, UpdateReviewInput, ReviewQueryInput } from "@validators/review.validator";
import type { ReviewStatus } from "@prisma/client";

const REVIEW_INCLUDE = {
  user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
} as const;

function toReviewResponse(review: ReviewWithUser): ReviewResponse {
  return {
    id: review.id,
    productId: review.productId,
    userId: review.userId,
    userName: `${review.user.firstName} ${review.user.lastName}`,
    userAvatar: review.user.avatarUrl,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    status: review.status,
    isVerifiedPurchase: review.isVerifiedPurchase,
    helpfulCount: review.helpfulCount,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

/* Product.rating/reviewCount are denormalized onto the product row so
   every product listing/detail read doesn't need a join + aggregate —
   recomputed here instead, on the much rarer write path. */
async function recomputeProductRating(productId: string): Promise<void> {
  const agg = await prisma.review.aggregate({
    where: { productId, status: "APPROVED" },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : 0,
      reviewCount: agg._count.rating,
    },
  });
}

export async function listReviews(
  query: ReviewQueryInput
): Promise<{ reviews: ReviewResponse[]; meta: PaginationMeta }> {
  const where = { status: "APPROVED" as ReviewStatus, ...(query.productId ? { productId: query.productId } : {}) };
  const { skip, take } = getPaginationArgs(query);

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({ where, include: REVIEW_INCLUDE, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.review.count({ where }),
  ]);

  return { reviews: reviews.map(toReviewResponse), meta: buildPaginationMeta(query, total) };
}

export async function createReview(userId: string, input: CreateReviewInput): Promise<ReviewResponse> {
  const product = await prisma.product.findUnique({ where: { id: input.productId } });
  if (!product) {
    throw new BadRequestError("Product not found");
  }

  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId: input.productId } },
  });
  if (existing) {
    throw new BadRequestError("You've already reviewed this product");
  }

  const purchase = await prisma.orderItem.findFirst({
    where: { productId: input.productId, order: { userId, status: "DELIVERED" } },
  });

  const review = await prisma.review.create({
    data: {
      userId,
      productId: input.productId,
      rating: input.rating,
      title: input.title,
      comment: input.comment,
      isVerifiedPurchase: !!purchase,
    },
    include: REVIEW_INCLUDE,
  });

  await recomputeProductRating(input.productId);

  return toReviewResponse(review);
}

async function assertOwnedReview(userId: string, isAdmin: boolean, reviewId: string) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) {
    throw new NotFoundError("Review not found");
  }
  if (!isAdmin && review.userId !== userId) {
    throw new ForbiddenError("You can only manage your own reviews");
  }
  return review;
}

export async function updateReview(
  userId: string,
  isAdmin: boolean,
  reviewId: string,
  input: UpdateReviewInput
): Promise<ReviewResponse> {
  const existing = await assertOwnedReview(userId, isAdmin, reviewId);

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: input,
    include: REVIEW_INCLUDE,
  });

  if (input.rating !== undefined) {
    await recomputeProductRating(existing.productId);
  }

  return toReviewResponse(updated);
}

export async function deleteReview(userId: string, isAdmin: boolean, reviewId: string): Promise<void> {
  const existing = await assertOwnedReview(userId, isAdmin, reviewId);
  await prisma.review.delete({ where: { id: reviewId } });
  await recomputeProductRating(existing.productId);
}

export async function moderateReview(reviewId: string, status: ReviewStatus): Promise<ReviewResponse> {
  const existing = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!existing) {
    throw new NotFoundError("Review not found");
  }

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: { status },
    include: REVIEW_INCLUDE,
  });

  await recomputeProductRating(existing.productId);

  return toReviewResponse(updated);
}
