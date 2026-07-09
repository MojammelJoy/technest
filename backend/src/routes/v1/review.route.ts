import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import * as reviewController from "@controllers/review.controller";
import {
  createReviewSchema,
  updateReviewSchema,
  reviewQuerySchema,
  moderateReviewSchema,
} from "@validators/review.validator";
import { idParamSchema } from "@validators/common.validator";

const router = Router();

router.get("/", validate({ query: reviewQuerySchema }), reviewController.listReviews);

router.post("/", authenticate, validate({ body: createReviewSchema }), reviewController.createReview);
router.patch(
  "/:id",
  authenticate,
  validate({ params: idParamSchema, body: updateReviewSchema }),
  reviewController.updateReview
);
router.delete("/:id", authenticate, validate({ params: idParamSchema }), reviewController.deleteReview);

router.patch(
  "/:id/moderate",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema, body: moderateReviewSchema }),
  reviewController.moderateReview
);

export default router;
