"use client";

import Link from "next/link";
import { ArrowLeftIcon, ExternalLinkIcon, FileIcon } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/shared/bug-badges";
import { BugReportDetailSkeleton } from "@/components/skeletons/bug-report-detail-skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  useBugReportQuery,
  type BugReportDetail,
} from "@/hooks/use-bug-reports";

export function BugReportDetailClient({
  bugReportId,
  initialReport,
}: {
  bugReportId: string;
  initialReport: NonNullable<BugReportDetail>;
}) {
  const { data: report, isLoading } = useBugReportQuery(
    bugReportId,
    initialReport
  );

  if (isLoading && !report) {
    return <BugReportDetailSkeleton />;
  }

  if (!report) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/bug-reports"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back to bug reports
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <code className="rounded-md bg-muted px-2.5 py-1 font-mono text-sm font-semibold">
            {report.bugCode}
          </code>
          <h1 className="text-2xl font-semibold tracking-tight">
            {report.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <SeverityBadge severity={report.severity} />
          <StatusBadge status={report.status} />
          <span>·</span>
          <span>Project: {report.project.name}</span>
          <span>·</span>
          <span>Reported by {report.tester.name}</span>
          <span>·</span>
          <span>
            Assignee: {report.developer?.name ?? "Unassigned"}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{report.description}</p>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Steps to Reproduce</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">
              {report.stepsToReproduce}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Expected Result</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">
              {report.expectedResult}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Actual Result</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{report.actualResult}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Attached Evidence ({report.evidences.length})
          </CardTitle>
          <CardDescription>
            Screenshots, recordings, logs, and supporting files.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {report.evidences.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No evidence attached to this report.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {report.evidences.map((item) => {
                const accessUrl = `/api/evidence/${item.id}`;
                const isImage = item.mimeType.startsWith("image/");
                const isVideo = item.mimeType.startsWith("video/");

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-lg border p-3"
                  >
                    {isImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={accessUrl}
                        alt={item.fileName}
                        className="max-h-64 w-full rounded-md object-contain bg-muted/40"
                      />
                    )}
                    {isVideo && (
                      <video
                        src={accessUrl}
                        controls
                        className="max-h-64 w-full rounded-md bg-black"
                      />
                    )}
                    {!isImage && !isVideo && (
                      <div className="flex items-center gap-2 rounded-md bg-muted/40 p-4 text-sm">
                        <FileIcon className="size-5 text-muted-foreground" />
                        <span className="truncate">{item.fileName}</span>
                      </div>
                    )}
                    <Separator />
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="truncate">{item.fileName}</span>
                      <Button asChild variant="ghost" size="sm">
                        <a
                          href={accessUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open
                          <ExternalLinkIcon data-icon="inline-end" />
                        </a>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
