"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ExternalLinkIcon,
  FileIcon,
  Loader2Icon,
  MonitorIcon,
  TerminalIcon,
} from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { BugCommentsCard } from "@/components/features/bug-reports/bug-comments-card";
import { BugStatusHistoryCard } from "@/components/features/bug-reports/bug-status-history-card";
import { BugVerificationPanel } from "@/components/features/bug-reports/bug-verification-panel";
import {
  useBugReportQuery,
  type BugReportDetail,
} from "@/hooks/use-bug-reports";
import { useAttachConsoleLogsMutation } from "@/hooks/use-evidence";
import type { UserRole } from "@/lib/generated/prisma/enums";

export function BugReportDetailClient({
  bugReportId,
  initialReport,
  userId,
  role,
}: {
  bugReportId: string;
  initialReport: NonNullable<BugReportDetail>;
  userId: string;
  role: UserRole;
}) {
  const { data: report, isLoading } = useBugReportQuery(
    bugReportId,
    initialReport
  );
  const attachLogsMutation = useAttachConsoleLogsMutation(bugReportId);

  const [logsDialogOpen, setLogsDialogOpen] = useState(false);
  const [logsJson, setLogsJson] = useState("");

  if (isLoading && !report) {
    return <BugReportDetailSkeleton />;
  }

  if (!report) {
    return null;
  }

  async function handleAttachLogs(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = await attachLogsMutation.mutateAsync(logsJson);
    if (result.ok) {
      setLogsJson("");
      setLogsDialogOpen(false);
    }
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
          <span>Assignee: {report.developer?.name ?? "Unassigned"}</span>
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

      {report.environment && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MonitorIcon className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Environment Metadata</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <span className="text-xs text-muted-foreground">Browser</span>
              <p className="font-medium">{report.environment.browser}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">
                Operating System
              </span>
              <p className="font-medium">
                {report.environment.operatingSystem}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Device Type</span>
              <p className="font-medium">{report.environment.deviceType}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">
                Screen Resolution
              </span>
              <p className="font-medium">
                {report.environment.screenResolution}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">App Version</span>
              <p className="font-medium">
                v{report.environment.applicationVersion}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Page URL</span>
              <p className="truncate font-medium">
                {report.environment.pageUrl}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Captured At</span>
              <p className="font-medium">
                {new Date(report.environment.capturedAt).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base">
              Attached Evidence ({report.evidences.length})
            </CardTitle>
            <CardDescription>
              Screenshots, screen recordings, console logs, and supporting
              files.
            </CardDescription>
          </div>
          <Dialog open={logsDialogOpen} onOpenChange={setLogsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <TerminalIcon data-icon="inline-start" />
                Attach Console Logs
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Attach Console / SDK Logs</DialogTitle>
                <DialogDescription>
                  Paste JSON logs exported from the BugVerify SDK or browser
                  console. Sensitive tokens are redacted automatically.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={handleAttachLogs}
                className="flex flex-col gap-4"
              >
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="attach-logs-json">Logs</FieldLabel>
                    <Textarea
                      id="attach-logs-json"
                      rows={6}
                      placeholder='[{"level":"error","message":"TypeError: ..."}]'
                      value={logsJson}
                      onChange={(e) => setLogsJson(e.target.value)}
                      required
                      disabled={attachLogsMutation.isPending}
                    />
                  </Field>
                </FieldGroup>
                <DialogFooter>
                  <Button type="submit" disabled={attachLogsMutation.isPending}>
                    {attachLogsMutation.isPending && (
                      <Loader2Icon
                        className="animate-spin"
                        data-icon="inline-start"
                      />
                    )}
                    Attach logs
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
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
                        className="max-h-64 w-full rounded-md bg-muted/40 object-contain"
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
                      <span className="truncate">
                        [{item.type}] {item.fileName}
                      </span>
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

      <BugVerificationPanel
        bugReportId={report.id}
        projectId={report.projectId}
        currentStatus={report.status}
        currentDeveloperId={report.developerId}
        testerId={report.testerId}
        userId={userId}
        role={role}
      />

      <BugCommentsCard bugReportId={report.id} comments={report.comments} />

      <BugStatusHistoryCard history={report.statusHistory} />
    </div>
  );
}
