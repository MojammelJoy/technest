import type { Notification, NotificationType } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { getPaginationArgs, buildPaginationMeta, type PaginationMeta } from "@utils/pagination";
import { NotFoundError } from "@utils/AppError";
import type { NotificationQueryInput } from "@validators/notification.validator";

export async function listNotifications(
  userId: string,
  query: NotificationQueryInput
): Promise<{ notifications: Notification[]; meta: PaginationMeta; unreadCount: number }> {
  const where = { userId, ...(query.isRead !== undefined ? { isRead: query.isRead } : {}) };
  const { skip, take } = getPaginationArgs(query);

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return { notifications, meta: buildPaginationMeta(query, total), unreadCount };
}

export async function markAsRead(userId: string, id: string): Promise<Notification> {
  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification || notification.userId !== userId) {
    throw new NotFoundError("Notification not found");
  }
  return prisma.notification.update({ where: { id }, data: { isRead: true } });
}

export async function markAllAsRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
}

/* Internal helper — called from other services (order status changes,
   etc.) rather than exposed as its own HTTP endpoint. Never throws: a
   failure to create a notification must not fail the action that
   triggered it. */
export async function createNotification(
  userId: string,
  data: { type: NotificationType; title: string; message: string; link?: string }
): Promise<void> {
  await prisma.notification.create({ data: { userId, ...data } }).catch(() => {});
}
