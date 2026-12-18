"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { CACHE_TAGS } from "@/components/cache-keys";
import { requireAuth } from "@/server/permissions/rbac";
import {
  listUserNotificationsCached,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/server/services/notifications.service";
import type { ActionResult } from "./auth.controller";

const markReadSchema = z.object({
  notificationId: z.string().uuid("Invalid notification ID."),
});

export async function getNotificationsAction() {
  const user = await requireAuth();
  return listUserNotificationsCached(user.id);
}

export async function markNotificationReadAction(input: {
  notificationId: string;
}): Promise<ActionResult> {
  const user = await requireAuth();
  const parsed = markReadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid notification ID." };
  }

  const result = await markNotificationAsRead(
    user.id,
    parsed.data.notificationId
  );
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.notifications(user.id));
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const user = await requireAuth();
  await markAllNotificationsAsRead(user.id);
  updateTag(CACHE_TAGS.notifications(user.id));
  return { ok: true };
}
