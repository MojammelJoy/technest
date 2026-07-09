import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as notificationService from "@services/notification.service";
import type { NotificationQueryInput } from "@validators/notification.validator";

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const { notifications, meta, unreadCount } = await notificationService.listNotifications(
    req.user!.id,
    req.query as unknown as NotificationQueryInput
  );
  sendSuccess(res, { notifications, unreadCount }, 200, { pagination: meta });
});

export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const notification = await notificationService.markAsRead(req.user!.id, req.params.id!);
  sendSuccess(res, { notification });
});

export const markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
  await notificationService.markAllAsRead(req.user!.id);
  sendSuccess(res, { message: "All notifications marked as read" });
});
