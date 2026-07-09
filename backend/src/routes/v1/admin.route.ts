import { Router } from "express";
import { validate } from "@middleware/validate";
import { authenticate } from "@middleware/authenticate";
import { authorize } from "@middleware/authorize";
import * as dashboardController from "@controllers/dashboard.controller";
import * as analyticsController from "@controllers/analytics.controller";
import * as customerController from "@controllers/customer.controller";
import { analyticsQuerySchema } from "@validators/analytics.validator";
import { customerQuerySchema, updateCustomerRoleSchema } from "@validators/customer.validator";
import { idParamSchema } from "@validators/common.validator";

const router = Router();

/* Every route under /admin requires an authenticated ADMIN/SUPERADMIN —
   Product/Order management live on their own resource routers instead
   (GET /products/admin, GET /orders/admin) since those are variations
   of an existing public resource rather than admin-only concepts. */
router.use(authenticate, authorize("ADMIN", "SUPERADMIN"));

router.get("/dashboard", dashboardController.getDashboardStats);

router.get("/analytics/sales", validate({ query: analyticsQuerySchema }), analyticsController.getSalesAnalytics);
router.get("/analytics/revenue", validate({ query: analyticsQuerySchema }), analyticsController.getRevenueAnalytics);

router.get("/customers", validate({ query: customerQuerySchema }), customerController.listCustomers);
router.get("/customers/:id", validate({ params: idParamSchema }), customerController.getCustomerById);
/* Role changes are sensitive enough to warrant a narrower gate than the
   rest of this router — only SUPERADMIN can grant/revoke admin rights. */
router.patch(
  "/customers/:id/role",
  authorize("SUPERADMIN"),
  validate({ params: idParamSchema, body: updateCustomerRoleSchema }),
  customerController.updateCustomerRole
);

export default router;
