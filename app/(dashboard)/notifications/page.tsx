import { Suspense } from "react";
import { redirect } from "next/navigation";
import { NotificationsSkeleton } from "@/components/skeletons/notifications-skeleton";
import { NotificationsClient } from "@/components/features/notifications/notifications-client";
import { getNotificationsAction } from "@/server/controllers/notifications.controller";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function NotificationsContent() {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }

  const notifications = await getNotificationsAction();
  return <NotificationsClient initialNotifications={notifications} />;
}

export default function NotificationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Notifications
        </h1>
        <p className="text-sm text-muted-foreground">
          Stay up to date on bug assignments, comments, and verification
          updates.
        </p>
      </div>
      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsContent />
      </Suspense>
    </div>
  );
}
