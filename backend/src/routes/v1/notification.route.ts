import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import * as notificationController from "@controllers/notification.controller";
import { notificationQuerySchema } from "@validators/notification.validator";
import { idParamSchema } from "@validators/common.validator";

const router = Router();

router.use(authenticate);

router.get("/", validate({ query: notificationQuerySchema }), notificationController.listNotifications);
router.patch("/read-all", notificationController.markAllAsRead);
router.patch("/:id/read", validate({ params: idParamSchema }), notificationController.markAsRead);

export default router;
