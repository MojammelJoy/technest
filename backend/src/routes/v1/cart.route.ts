import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import * as cartController from "@controllers/cart.controller";
import {
  addCartItemSchema,
  updateCartItemSchema,
  applyCouponSchema,
  cartItemParamSchema,
} from "@validators/cart.validator";

const router = Router();

/* Every cart route is scoped to the authenticated user's own cart —
   there is no route that takes a cart id, so there's nothing for one
   user to access on another's cart. */
router.use(authenticate);

router.get("/", cartController.getCart);
router.post("/items", validate({ body: addCartItemSchema }), cartController.addItem);
router.patch(
  "/items/:itemId",
  validate({ params: cartItemParamSchema, body: updateCartItemSchema }),
  cartController.updateItemQuantity
);
router.delete("/items/:itemId", validate({ params: cartItemParamSchema }), cartController.removeItem);
router.delete("/", cartController.clearCart);
router.post("/coupon", validate({ body: applyCouponSchema }), cartController.applyCoupon);
router.delete("/coupon", cartController.removeCoupon);

export default router;
