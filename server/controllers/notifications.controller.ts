import { z } from "zod";
import {
  listUserNotificationsCached,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/server/services/notifications.service";

const markReadSchema = z.object({
  notificationId: z.string().uuid("Invalid notification ID."),
});

export const notificationsController = {
  async list(userId: string) {
    return listUserNotificationsCached(userId);
  },

  async markRead(userId: string, input: unknown) {
    const parsed = markReadSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Invalid notification ID." };
    }
    return markNotificationAsRead(userId, parsed.data.notificationId);
  },

  async markAllRead(userId: string) {
    return markAllNotificationsAsRead(userId);
  },
};
