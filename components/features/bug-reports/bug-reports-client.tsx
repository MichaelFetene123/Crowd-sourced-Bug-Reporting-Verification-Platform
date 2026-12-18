"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BugIcon, PlusIcon } from "lucide-react";
import { BugReportForm } from "@/components/features/bug-reports/bug-report-form";
import { SeverityBadge, StatusBadge } from "@/components/shared/bug-badges";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useBugReportsQuery,
  type BugReportListItem,
} from "@/hooks/use-bug-reports";
import { useProjectsQuery, type ProjectListItem } from "@/hooks/use-projects";
import type {
  BugSeverity,
  BugStatus,
  UserRole,
} from "@/lib/generated/prisma/enums";

const ALL_STATUSES: BugStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "FIXED",
  "VERIFIED",
  "CLOSED",
  "REJECTED",
  "DUPLICATE",
  "REOPENED",
];

const ALL_SEVERITIES: BugSeverity[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export function BugReportsClient({
  role,
  initialReports,
  initialProjects,
  initialProjectId,
}: {
  role: UserRole;
  initialReports: BugReportListItem[];
  initialProjects: ProjectListItem[];
  initialProjectId?: string;
}) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [projectId, setProjectId] = useState<string>(initialProjectId || "all");
  const [status, setStatus] = useState<string>("all");
  const [severity, setSeverity] = useState<string>("all");

  const filters = {
    projectId: projectId === "all" ? undefined : projectId,
    status: status === "all" ? undefined : (status as BugStatus),
    severity: severity === "all" ? undefined : (severity as BugSeverity),
  };

  const hasFilters = Boolean(
    filters.projectId || filters.status || filters.severity
  );

  const { data: reports = [], isLoading } = useBugReportsQuery(
    filters,
    hasFilters ? undefined : initialReports
  );
  const { data: projects = [] } = useProjectsQuery(initialProjects);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Select value={projectId} onValueChange={setProjectId}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All projects</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All statuses</SelectItem>
                {ALL_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.replaceAll("_", " ")}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select value={severity} onValueChange={setSeverity}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All severities" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All severities</SelectItem>
                {ALL_SEVERITIES.map((sev) => (
                  <SelectItem key={sev} value={sev}>
                    {sev}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {(role === "TESTER" || role === "ADMIN") && (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusIcon data-icon="inline-start" />
                Add Report
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] sm:max-w-3xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Submit Bug Report</DialogTitle>
                <DialogDescription>
                  Provide reproduction steps, capture screen recordings, and
                  attach supporting evidence.
                </DialogDescription>
              </DialogHeader>
              <BugReportForm
                initialProjects={projects}
                initialProjectId={initialProjectId}
                embedded
                onCancel={() => setCreateOpen(false)}
                onSuccess={(id) => {
                  setCreateOpen(false);
                  router.push(`/bug-reports/${id}`);
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} columns={7} />
      ) : reports.length === 0 ? (
        <Card>
          <CardHeader>
            <BugIcon className="mb-2 size-6 text-muted-foreground" />
            <CardTitle className="text-base">No bug reports found</CardTitle>
            <CardDescription>
              {hasFilters
                ? "Try clearing your filters to view more reports."
                : "No bug reports have been submitted for your projects yet."}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned Developer</TableHead>
                <TableHead className="text-right">Evidence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-mono text-xs font-medium">
                    <Link
                      href={`/bug-reports/${report.id}`}
                      className="text-primary hover:underline"
                    >
                      {report.bugCode}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-xs truncate font-medium">
                    <Link
                      href={`/bug-reports/${report.id}`}
                      className="hover:underline"
                    >
                      {report.title}
                    </Link>
                  </TableCell>
                  <TableCell>{report.project.name}</TableCell>
                  <TableCell>
                    <SeverityBadge severity={report.severity} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={report.status} />
                  </TableCell>
                  <TableCell>
                    {report.developer?.name ?? (
                      <span className="text-muted-foreground">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {report._count.evidences}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
