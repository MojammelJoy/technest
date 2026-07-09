import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import * as couponController from "@controllers/coupon.controller";
import { createCouponSchema, updateCouponSchema, couponQuerySchema } from "@validators/coupon.validator";
import { idParamSchema } from "@validators/common.validator";

const router = Router();

/* Coupon management is entirely admin-facing — customers only ever
   interact with coupons indirectly through POST /cart/coupon, which
   calls coupon.service.ts's resolveCouponDiscount directly rather than
   going through this CRUD surface. */
router.use(authenticate, authorize("ADMIN", "SUPERADMIN"));

router.get("/", validate({ query: couponQuerySchema }), couponController.listCoupons);
router.post("/", validate({ body: createCouponSchema }), couponController.createCoupon);
router.get("/:id", validate({ params: idParamSchema }), couponController.getCouponById);
router.patch("/:id", validate({ params: idParamSchema, body: updateCouponSchema }), couponController.updateCoupon);
router.delete("/:id", validate({ params: idParamSchema }), couponController.deleteCoupon);

export default router;
