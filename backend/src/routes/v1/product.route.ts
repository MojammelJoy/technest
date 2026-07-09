import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import * as productController from "@controllers/product.controller";
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  adminProductQuerySchema,
  curatedProductQuerySchema,
} from "@validators/product.validator";
import { idParamSchema, slugParamSchema } from "@validators/common.validator";

const router = Router();

/* Curated list and admin routes MUST be registered before the "/:slug"
   route below — otherwise Express matches "featured"/"bestsellers"/
   "flash-sale"/"admin" as a slug value and this dynamic route never
   gets a chance to run (same reasoning as GET /orders/admin). */
router.get("/featured", validate({ query: curatedProductQuerySchema }), productController.getFeaturedProducts);
router.get("/bestsellers", validate({ query: curatedProductQuerySchema }), productController.getBestsellers);
router.get("/flash-sale", validate({ query: curatedProductQuerySchema }), productController.getFlashSaleProducts);
router.get(
  "/admin",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ query: adminProductQuerySchema }),
  productController.listProductsForAdmin
);

router.get("/", validate({ query: productQuerySchema }), productController.listProducts);
router.get("/:slug", validate({ params: slugParamSchema }), productController.getProductBySlug);

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ body: createProductSchema }),
  productController.createProduct
);
router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema, body: updateProductSchema }),
  productController.updateProduct
);
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema }),
  productController.deleteProduct
);

export default router;
