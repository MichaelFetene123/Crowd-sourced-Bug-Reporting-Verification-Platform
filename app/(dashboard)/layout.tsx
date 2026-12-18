import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { AppShellSkeleton } from "@/components/skeletons/app-shell-skeleton";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";
import { getActiveSessionUser } from "@/server/permissions/rbac";

export const instant = false;

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/api/auth/session-expired");
  }

  return <AppShell user={user}>{children}</AppShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <AppShellSkeleton>
          <DashboardSkeleton />
        </AppShellSkeleton>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
