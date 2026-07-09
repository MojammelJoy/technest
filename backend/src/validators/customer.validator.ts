import { z } from "zod";
import { paginationQuerySchema } from "@validators/common.validator";

export const customerQuerySchema = paginationQuerySchema.extend({
  q: z.string().max(200).trim().optional(),
  role: z.enum(["CUSTOMER", "ADMIN", "SUPERADMIN"]).optional(),
  isEmailVerified: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
});

export const updateCustomerRoleSchema = z.object({
  role: z.enum(["CUSTOMER", "ADMIN", "SUPERADMIN"]),
});

export type CustomerQueryInput = z.infer<typeof customerQuerySchema>;
export type UpdateCustomerRoleInput = z.infer<typeof updateCustomerRoleSchema>;
