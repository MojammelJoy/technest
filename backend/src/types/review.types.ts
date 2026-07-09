import type { Review, ReviewStatus } from "@prisma/client";

export type ReviewWithUser = Review & {
  user: { id: string; firstName: string; lastName: string; avatarUrl: string | null };
};

export interface ReviewResponse {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar: string | null;
  rating: number;
  title: string | null;
  comment: string;
  status: ReviewStatus;
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: Date;
  updatedAt: Date;
}
