"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  BugIcon,
  FolderKanbanIcon,
  PlusIcon,
  UsersIcon,
} from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/shared/bug-badges";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDashboardQuery, type DashboardSummary } from "@/hooks/use-dashboard";
import type { UserRole } from "@/lib/generated/prisma/enums";

export function DashboardClient({
  userName,
  role,
  initialSummary,
}: {
  userName: string;
  role: UserRole;
  initialSummary: DashboardSummary;
}) {
  const { data: summary, isLoading } = useDashboardQuery(initialSummary);

  if (isLoading && !summary) {
    return <DashboardSkeleton />;
  }

  if (!summary) {
    return null;
  }

  const fixedCount =
    summary.byStatus.find((s) => s.status === "FIXED")?.count ?? 0;
  const verifiedCount =
    summary.byStatus.find((s) => s.status === "VERIFIED")?.count ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome, {userName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {role === "ADMIN"
              ? "Platform-wide project, bug, and verification overview."
              : role === "DEVELOPER"
                ? "Assigned defects and project bug queue."
                : "Your testing projects, submitted reports, and fix verifications."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(role === "TESTER" || role === "ADMIN") && (
            <Button asChild>
              <Link href="/bug-reports/new">
                <PlusIcon data-icon="inline-start" />
                Report Bug
              </Link>
            </Button>
          )}
          {role === "ADMIN" && (
            <Button asChild variant="outline">
              <Link href="/admin/users">
                <UsersIcon data-icon="inline-start" />
                Manage Users
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/projects">
              <FolderKanbanIcon data-icon="inline-start" />
              Projects
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Accessible Projects</CardDescription>
            <CardTitle className="text-3xl">{summary.projectCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Bug Reports</CardDescription>
            <CardTitle className="text-3xl">{summary.totalBugs}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>
              {role === "DEVELOPER"
                ? "Active Assigned to Me"
                : role === "TESTER"
                  ? "Submitted by Me"
                  : "Awaiting Verification"}
            </CardDescription>
            <CardTitle className="text-3xl">
              {role === "DEVELOPER"
                ? summary.assignedToMeCount
                : role === "TESTER"
                  ? summary.reportedByMeCount
                  : fixedCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Verified Fixes</CardDescription>
            <CardTitle className="text-3xl">{verifiedCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bug Counts by Status</CardTitle>
            <CardDescription>
              Distribution across the verification lifecycle.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {summary.byStatus.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No bug reports recorded yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {summary.byStatus.map((item) => (
                  <div
                    key={item.status}
                    className="flex items-center gap-2 rounded-md border px-3 py-1.5"
                  >
                    <StatusBadge status={item.status} />
                    <span className="font-mono text-sm font-semibold">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bug Counts by Severity</CardTitle>
            <CardDescription>
              Breakdown by defect impact level.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {summary.bySeverity.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No bug reports recorded yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {summary.bySeverity.map((item) => (
                  <div
                    key={item.severity}
                    className="flex items-center gap-2 rounded-md border px-3 py-1.5"
                  >
                    <SeverityBadge severity={item.severity} />
                    <span className="font-mono text-sm font-semibold">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base">Recent Bug Reports</CardTitle>
            <CardDescription>
              Latest defect activity across your projects.
            </CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/bug-reports">
              View all
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {summary.recentBugs.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BugIcon className="size-4" />
              <span>No recent bug reports.</span>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.recentBugs.map((bug) => (
                    <TableRow key={bug.id}>
                      <TableCell className="font-mono text-xs font-medium">
                        <Link
                          href={`/bug-reports/${bug.id}`}
                          className="text-primary hover:underline"
                        >
                          {bug.bugCode}
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-xs truncate font-medium">
                        <Link
                          href={`/bug-reports/${bug.id}`}
                          className="hover:underline"
                        >
                          {bug.title}
                        </Link>
                      </TableCell>
                      <TableCell>{bug.project.name}</TableCell>
                      <TableCell>
                        <SeverityBadge severity={bug.severity} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={bug.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
