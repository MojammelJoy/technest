import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import * as wishlistController from "@controllers/wishlist.controller";
import { addWishlistItemSchema, productIdParamSchema } from "@validators/wishlist.validator";

const router = Router();

/* Scoped to the authenticated user's own wishlist, same as /cart. */
router.use(authenticate);

router.get("/", wishlistController.getWishlist);
router.post("/items", validate({ body: addWishlistItemSchema }), wishlistController.addItem);
router.delete("/items/:productId", validate({ params: productIdParamSchema }), wishlistController.removeItem);

export default router;
