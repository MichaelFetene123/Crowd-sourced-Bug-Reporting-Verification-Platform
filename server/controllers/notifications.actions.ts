"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { notificationsController } from "@/server/controllers/notifications.controller";
import { requireAuth } from "@/server/permissions/rbac";
import type { ActionResult } from "./auth.actions";

export async function getNotificationsAction() {
  const user = await requireAuth();
  return notificationsController.list(user.id);
}

export async function markNotificationReadAction(input: {
  notificationId: string;
}): Promise<ActionResult> {
  const user = await requireAuth();
  const result = await notificationsController.markRead(user.id, input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.notifications(user.id));
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const user = await requireAuth();
  await notificationsController.markAllRead(user.id);
  updateTag(CACHE_TAGS.notifications(user.id));
  return { ok: true };
}
