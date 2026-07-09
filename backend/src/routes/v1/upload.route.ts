import { Router } from "express";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import { upload } from "@middleware/upload";
import { UPLOAD } from "@config/constants";
import * as uploadController from "@controllers/upload.controller";

const router = Router();

router.use(authenticate);

/* Self-service — every authenticated user manages their own avatar,
   no separate resource id needed. */
router.post("/avatar", upload.single("avatar"), uploadController.uploadAvatar);
router.delete("/avatar", uploadController.removeAvatar);

/* Returns uploaded URLs only — the caller (admin UI) assembles the full
   ProductImage[] payload (adding alt text, order, isPrimary) and sends
   it through the existing POST/PATCH /products endpoints, so upload and
   product-data mutation stay two separate concerns. */
router.post(
  "/products/images",
  authorize("ADMIN", "SUPERADMIN"),
  upload.array("images", UPLOAD.MAX_FILES_PER_UPLOAD),
  uploadController.uploadProductImages
);

export default router;
