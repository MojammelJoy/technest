import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import * as orderController from "@controllers/order.controller";
import {
  createOrderSchema,
  orderQuerySchema,
  adminOrderQuerySchema,
  updateOrderStatusSchema,
} from "@validators/order.validator";
import { idParamSchema } from "@validators/common.validator";

const router = Router();

router.use(authenticate);

router.post("/", validate({ body: createOrderSchema }), orderController.createOrder);
router.get("/", validate({ query: orderQuerySchema }), orderController.listMyOrders);

/* Registered before "/:id" — both are single path segments, so if "/:id"
   ran first, a request to "/orders/admin" would incorrectly match it
   with id="admin" instead of reaching this admin listing. */
router.get(
  "/admin",
  authorize("ADMIN", "SUPERADMIN"),
  validate({ query: adminOrderQuerySchema }),
  orderController.listAllOrders
);

router.get("/:id", validate({ params: idParamSchema }), orderController.getOrderById);
router.patch(
  "/:id/status",
  authorize("ADMIN", "SUPERADMIN"),
  validate({ params: idParamSchema, body: updateOrderStatusSchema }),
  orderController.updateOrderStatus
);

export default router;
