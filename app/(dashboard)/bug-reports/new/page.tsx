import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ProfileSkeleton } from "@/components/skeletons/profile-skeleton";
import { BugReportForm } from "@/components/features/bug-reports/bug-report-form";
import { getProjectsAction } from "@/server/controllers/projects.controller";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function NewBugReportContent({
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
  if (user.role !== "TESTER" && user.role !== "ADMIN") {
    redirect("/bug-reports");
  }

  const projects = await getProjectsAction();
  return (
    <BugReportForm initialProjects={projects} initialProjectId={projectId} />
  );
}

export default function NewBugReportPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Submit Bug Report
        </h1>
        <p className="text-sm text-muted-foreground">
          Report a defect for a testing project and attach supporting evidence.
        </p>
      </div>
      <Suspense fallback={<ProfileSkeleton />}>
        <NewBugReportContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
