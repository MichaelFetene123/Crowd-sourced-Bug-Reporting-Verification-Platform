"use client";

import { HistoryIcon } from "lucide-react";
import { StatusBadge } from "@/components/shared/bug-badges";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BugReportDetail } from "@/hooks/use-bug-reports";

type HistoryItem = NonNullable<BugReportDetail>["statusHistory"][number];

export function BugStatusHistoryCard({
  history,
}: {
  history: HistoryItem[];
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <HistoryIcon className="size-4 text-muted-foreground" />
          <CardTitle className="text-base">
            Status History ({history.length})
          </CardTitle>
        </div>
        <CardDescription>
          Audit log of all status transitions for this report.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No status history recorded.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {entry.oldStatus ? (
                    <>
                      <StatusBadge status={entry.oldStatus} />
                      <span className="text-muted-foreground">→</span>
                    </>
                  ) : null}
                  <StatusBadge status={entry.newStatus} />
                  <span className="text-xs text-muted-foreground">
                    by {entry.changedBy.name} ({entry.changedBy.role})
                  </span>
                </div>
                <span
                  className="text-xs text-muted-foreground"
                  suppressHydrationWarning
                >
                  {new Date(entry.changedAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
