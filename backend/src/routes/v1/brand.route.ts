import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import * as brandController from "@controllers/brand.controller";
import { createBrandSchema, updateBrandSchema, brandQuerySchema } from "@validators/brand.validator";
import { idParamSchema, slugParamSchema } from "@validators/common.validator";

const router = Router();

router.get("/", validate({ query: brandQuerySchema }), brandController.listBrands);
router.get("/:slug", validate({ params: slugParamSchema }), brandController.getBrandBySlug);

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ body: createBrandSchema }),
  brandController.createBrand
);
router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema, body: updateBrandSchema }),
  brandController.updateBrand
);
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema }),
  brandController.deleteBrand
);

export default router;
