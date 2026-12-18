import { Suspense } from "react";
import { redirect } from "next/navigation";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { BugReportsClient } from "@/components/features/bug-reports/bug-reports-client";
import { getBugReportsAction } from "@/server/controllers/bug-reports.controller";
import { getProjectsAction } from "@/server/controllers/projects.controller";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function BugReportsContent({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const [{ projectId }, user] = await Promise.all([
    searchParams,
    getActiveSessionUser(),
  ]);
  if (!user) {
    redirect("/login");
  }

  const [reports, projects] = await Promise.all([
    getBugReportsAction(projectId ? { projectId } : undefined),
    getProjectsAction(),
  ]);

  return (
    <BugReportsClient
      role={user.role}
      initialReports={reports}
      initialProjects={projects}
      initialProjectId={projectId}
    />
  );
}

export default function BugReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Bug Reports</h1>
        <p className="text-sm text-muted-foreground">
          Review reported defects, attached evidence, and verification status.
        </p>
      </div>
      <Suspense fallback={<TableSkeleton rows={6} columns={6} />}>
        <BugReportsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
