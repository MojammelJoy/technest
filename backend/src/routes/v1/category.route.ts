import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import * as categoryController from "@controllers/category.controller";
import { createCategorySchema, updateCategorySchema, categoryQuerySchema } from "@validators/category.validator";
import { idParamSchema, slugParamSchema } from "@validators/common.validator";

const router = Router();

router.get("/", validate({ query: categoryQuerySchema }), categoryController.listCategories);
router.get("/:slug", validate({ params: slugParamSchema }), categoryController.getCategoryBySlug);

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ body: createCategorySchema }),
  categoryController.createCategory
);
router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema, body: updateCategorySchema }),
  categoryController.updateCategory
);
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema }),
  categoryController.deleteCategory
);

export default router;
