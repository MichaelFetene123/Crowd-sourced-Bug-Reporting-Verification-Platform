import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { prisma } from "@/lib/db/prisma";

export async function listUserNotificationsCached(userId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.notifications(userId));
  cacheLife("seconds");

  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      bugReport: {
        select: { id: true, bugCode: true, title: true },
      },
    },
  });
}

export async function markNotificationAsRead(
  userId: string,
  notificationId: string
) {
  const existing = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
    select: { id: true },
  });

  if (!existing) {
    return { ok: false as const, error: "Notification not found." };
  }

  await prisma.notification.update({
    where: { id: existing.id },
    data: { isRead: true },
  });

  return { ok: true as const };
}

export async function markAllNotificationsAsRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });

  return { ok: true as const };
}
