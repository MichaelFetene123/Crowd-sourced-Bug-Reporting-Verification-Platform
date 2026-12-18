import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";
import { DashboardClient } from "@/components/features/dashboard/dashboard-client";
import { getDashboardSummaryAction } from "@/server/controllers/dashboard.controller";
import { getActiveSessionUser } from "@/server/permissions/rbac";

export const instant = false;

async function DashboardContent() {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/api/auth/session-expired");
  }

  const summary = await getDashboardSummaryAction();
  return (
    <DashboardClient
      userName={user.name}
      role={user.role}
      initialSummary={summary}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
