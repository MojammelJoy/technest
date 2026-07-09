import { Router } from "express";
import healthRoute from "@routes/v1/health.route";
import authRoute from "@routes/v1/auth.route";
import userRoute from "@routes/v1/user.route";
import categoryRoute from "@routes/v1/category.route";
import brandRoute from "@routes/v1/brand.route";
import productRoute from "@routes/v1/product.route";
import cartRoute from "@routes/v1/cart.route";
import wishlistRoute from "@routes/v1/wishlist.route";
import orderRoute from "@routes/v1/order.route";
import reviewRoute from "@routes/v1/review.route";
import paymentRoute from "@routes/v1/payment.route";
import couponRoute from "@routes/v1/coupon.route";
import notificationRoute from "@routes/v1/notification.route";
import adminRoute from "@routes/v1/admin.route";
import uploadRoute from "@routes/v1/upload.route";
import inngestRoute from "@routes/v1/inngest.route";

const router = Router();

/* This file is the single place that defines what exists under
   /api/v1. Note: the Stripe webhook is NOT here — see app.ts for why it
   needs to bypass the global JSON body parser entirely. */
router.use("/health", healthRoute);
router.use("/auth", authRoute);
router.use("/users", userRoute);
router.use("/categories", categoryRoute);
router.use("/brands", brandRoute);
router.use("/products", productRoute);
router.use("/cart", cartRoute);
router.use("/wishlist", wishlistRoute);
router.use("/orders", orderRoute);
router.use("/reviews", reviewRoute);
router.use("/payments", paymentRoute);
router.use("/coupons", couponRoute);
router.use("/notifications", notificationRoute);
router.use("/admin", adminRoute);
router.use("/uploads", uploadRoute);
router.use("/inngest", inngestRoute);

export default router;
