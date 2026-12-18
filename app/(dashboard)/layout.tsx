import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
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
        <div className="mx-auto max-w-6xl p-6">
          <DashboardSkeleton />
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
