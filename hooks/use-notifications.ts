"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { QUERY_KEYS } from "@/components/cache-keys";
import {
  getNotificationsAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/server/controllers/notifications.controller";

export type NotificationItem = Awaited<
  ReturnType<typeof getNotificationsAction>
>[number];

export function useNotificationsQuery(initialData?: NotificationItem[]) {
  return useQuery({
    queryKey: QUERY_KEYS.notifications,
    queryFn: () => getNotificationsAction(),
    initialData,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) =>
      markNotificationReadAction({ notificationId }),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
    },
    onError: () => {
      toast.error("Failed to mark notification as read.");
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markAllNotificationsReadAction(),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("All notifications marked as read.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
    },
    onError: () => {
      toast.error("Failed to update notifications.");
    },
  });
}
