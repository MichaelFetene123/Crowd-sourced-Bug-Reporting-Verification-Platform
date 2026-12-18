import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getBugReportByIdAction } from "@/server/controllers/bug-reports.controller";
import { BugReportDetailSkeleton } from "@/components/skeletons/bug-report-detail-skeleton";
import { BugReportDetailClient } from "@/components/features/bug-reports/bug-report-detail-client";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function BugReportDetailContent({
  bugReportId,
}: {
  bugReportId: string;
}) {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }

  const report = await getBugReportByIdAction(bugReportId);
  if (!report) {
    notFound();
  }

  return (
    <BugReportDetailClient
      bugReportId={bugReportId}
      initialReport={report}
      userId={user.id}
      role={user.role}
    />
  );
}

export default async function BugReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<BugReportDetailSkeleton />}>
      <BugReportDetailContent bugReportId={id} />
    </Suspense>
  );
}
