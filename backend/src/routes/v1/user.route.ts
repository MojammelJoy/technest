import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import * as userController from "@controllers/user.controller";
import {
  updateProfileSchema,
  changePasswordSchema,
  createAddressSchema,
  updateAddressSchema,
} from "@validators/user.validator";
import { idParamSchema } from "@validators/common.validator";

const router = Router();

/* Every route here is self-service on the caller's own account — there
   is no route that takes a user id, so there's nothing for one user to
   access on another's profile/addresses. */
router.use(authenticate);

router.patch("/me", validate({ body: updateProfileSchema }), userController.updateProfile);
router.patch("/me/password", validate({ body: changePasswordSchema }), userController.changePassword);

router.get("/me/addresses", userController.listAddresses);
router.post("/me/addresses", validate({ body: createAddressSchema }), userController.createAddress);
router.patch(
  "/me/addresses/:id",
  validate({ params: idParamSchema, body: updateAddressSchema }),
  userController.updateAddress
);
router.delete("/me/addresses/:id", validate({ params: idParamSchema }), userController.deleteAddress);

export default router;
