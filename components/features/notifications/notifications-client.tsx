"use client";

import Link from "next/link";
import { BellIcon, CheckCheckIcon, CheckIcon, Loader2Icon } from "lucide-react";
import { NotificationsSkeleton } from "@/components/skeletons/notifications-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
  type NotificationItem,
} from "@/hooks/use-notifications";

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[];
}) {
  const { data: notifications = [], isLoading } =
    useNotificationsQuery(initialNotifications);
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllNotificationsReadMutation();

  if (isLoading && notifications.length === 0) {
    return <NotificationsSkeleton />;
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base">
            Inbox ({unreadCount} unread)
          </CardTitle>
          <CardDescription>
            Assignments, comments, and status updates across your projects.
          </CardDescription>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            disabled={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
          >
            {markAllMutation.isPending ? (
              <Loader2Icon className="animate-spin" data-icon="inline-start" />
            ) : (
              <CheckCheckIcon data-icon="inline-start" />
            )}
            Mark all as read
          </Button>
        )}
      </CardHeader>

      <CardContent>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <BellIcon className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              You have no notifications yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead && <Badge variant="default">New</Badge>}
                    {item.bugReport ? (
                      <Link
                        href={`/bug-reports/${item.bugReport.id}`}
                        className="text-sm font-medium hover:underline"
                      >
                        {item.message}
                      </Link>
                    ) : (
                      <span className="text-sm font-medium">{item.message}</span>
                    )}
                  </div>
                  <span
                    className="text-xs text-muted-foreground"
                    suppressHydrationWarning
                  >
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                {!item.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={markReadMutation.isPending}
                    onClick={() => markReadMutation.mutate(item.id)}
                  >
                    <CheckIcon data-icon="inline-start" />
                    Mark read
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
