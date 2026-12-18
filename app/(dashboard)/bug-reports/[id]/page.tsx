import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { BugReportDetailSkeleton } from "@/components/skeletons/bug-report-detail-skeleton";
import { BugReportDetailClient } from "@/components/features/bug-reports/bug-report-detail-client";
import { getBugReportByIdAction } from "@/server/controllers/bug-reports.controller";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function BugReportDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([params, getActiveSessionUser()]);
  if (!user) {
    redirect("/login");
  }

  const report = await getBugReportByIdAction(id);
  if (!report) {
    notFound();
  }

  return (
    <BugReportDetailClient
      bugReportId={id}
      initialReport={report}
      userId={user.id}
      role={user.role}
    />
  );
}

export default function BugReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<BugReportDetailSkeleton />}>
      <BugReportDetailContent params={params} />
    </Suspense>
  );
}
