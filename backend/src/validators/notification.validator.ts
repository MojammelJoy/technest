import { z } from "zod";
import { paginationQuerySchema } from "@validators/common.validator";

export const notificationQuerySchema = paginationQuerySchema.extend({
  isRead: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
});

export type NotificationQueryInput = z.infer<typeof notificationQuerySchema>;
