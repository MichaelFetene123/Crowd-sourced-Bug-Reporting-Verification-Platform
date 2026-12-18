import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUsersAction } from "@/server/controllers/users.controller";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { AdminUsersClient } from "@/components/features/users/admin-users-client";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function AdminUsersContent() {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await getUsersAction();
  return <AdminUsersClient currentAdminId={user.id} initialUsers={users} />;
}

export default function AdminUsersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          User Management
        </h1>
        <p className="text-sm text-muted-foreground">
          View, create, update roles, and activate or deactivate platform
          accounts.
        </p>
      </div>
      <Suspense fallback={<TableSkeleton rows={6} columns={6} />}>
        <AdminUsersContent />
      </Suspense>
    </div>
  );
}
