import type { Notification } from "@prisma/client";

/* Plain passthrough — no Decimal fields to convert. */
export type NotificationResponse = Notification;
