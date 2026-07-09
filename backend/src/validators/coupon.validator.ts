import { z } from "zod";

const couponBaseSchema = z.object({
  code: z
    .string()
    .min(3, "Code must be at least 3 characters")
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/, "Code may only contain letters, numbers, hyphens, and underscores")
    .trim(),
  type: z.enum(["PERCENTAGE", "FIXED"]),
  value: z.coerce.number().positive("Value must be positive"),
  description: z.string().min(1, "Description is required").max(200).trim(),
  minSubtotal: z.coerce.number().positive().optional(),
  maxDiscount: z.coerce.number().positive().optional(),
  isActive: z.boolean().default(true),
  usageLimit: z.coerce.number().int().positive().optional(),
  expiresAt: z.coerce.date().optional(),
});

/* A PERCENTAGE coupon over 100% would grant more than the item is worth;
   maxDiscount only makes sense alongside PERCENTAGE (a FIXED coupon's
   value already IS its cap). */
export const createCouponSchema = couponBaseSchema
  .refine((data) => data.type !== "PERCENTAGE" || data.value <= 100, {
    message: "A percentage coupon cannot exceed 100",
    path: ["value"],
  })
  .refine((data) => data.type !== "FIXED" || data.maxDiscount === undefined, {
    message: "maxDiscount only applies to PERCENTAGE coupons",
    path: ["maxDiscount"],
  });

export const updateCouponSchema = couponBaseSchema.partial();

export const couponQuerySchema = z.object({
  isActive: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
});

export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;
export type CouponQueryInput = z.infer<typeof couponQuerySchema>;
